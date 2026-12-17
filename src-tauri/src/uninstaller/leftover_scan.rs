use super::*;

pub(crate) fn reg_subkeys(root: &str) -> Vec<String> {
    let Ok(output) = reg_query_raw(root, false) else {
        return Vec::new();
    };
    if !output.status.success() {
        return Vec::new();
    }
    parse_reg_blocks(&decode(&output.stdout))
        .into_iter()
        .map(|block| block.key)
        .collect()
}

pub(crate) fn registry_candidates(
    app: &Software,
    matcher: &Matcher,
    include_uninstall_key: bool,
) -> Vec<(String, String)> {
    let mut map: HashMap<String, String> = HashMap::new();
    for root in ["HKCU\\Software", "HKLM\\SOFTWARE", "HKLM\\SOFTWARE\\WOW6432Node"] {
        for key in reg_subkeys(root) {
            let name = key.rsplit('\\').next().unwrap_or("").to_string();
            if name.is_empty() {
                continue;
            }
            if matcher.matches_name(&name) {
                map.entry(key.to_lowercase()).or_insert(key);
            } else if matcher.matches_vendor(&name) {
                for child in reg_subkeys(&key) {
                    let cname = child.rsplit('\\').next().unwrap_or("").to_string();
                    if matcher.matches_name(&cname) {
                        map.entry(child.to_lowercase()).or_insert(child);
                    }
                }
            }
        }
    }
    if include_uninstall_key && uninstall_key_ok(&app.key) {
        if reg_query_raw(&app.key, false)
            .map(|o| o.status.success())
            .unwrap_or(false)
        {
            map.entry(app.key.to_lowercase())
                .or_insert_with(|| app.key.clone());
        }
    }
    map.into_values()
        .map(|key| {
            (
                key.rsplit('\\').next().unwrap_or("").to_string(),
                key,
            )
        })
        .collect()
}

pub(crate) fn inspect_path(candidate: &PathCandidate) -> (u64, Vec<Alert>, bool) {
    let (walked, alerts) = guardian::inspect_sized(&candidate.path);
    let bytes = if candidate.kind == "folder" {
        walked
    } else {
        fs::metadata(&candidate.path).map(|m| m.len()).unwrap_or(0)
    };
    let can_remove = alerts.is_empty() && path_allowed(&candidate.path);
    (bytes, alerts, can_remove)
}

pub fn leftovers(key: &str) -> Result<Vec<Leftover>, String> {
    if !cfg!(windows) {
        return Ok(Vec::new());
    }
    let app = snapshot_for(key)
        .or_else(|| software_for_key(key).ok())
        .ok_or_else(|| "Programme introuvable ou déjà désinstallé hors session".to_string())?;
    let matcher = Matcher::new(&app.name, &app.publisher);
    let mut items = Vec::new();
    for candidate in file_candidates(&app, &matcher) {
        let (bytes, alerts, can_remove) = inspect_path(&candidate);
        items.push(Leftover {
            kind: candidate.kind.into(),
            path: candidate.path.to_string_lossy().into_owned(),
            name: candidate.name,
            bytes,
            alerts,
            can_remove,
        });
    }
    for (name, path) in registry_candidates(&app, &matcher, was_uninstalled(key)) {
        items.push(Leftover {
            kind: "registry".into(),
            path,
            name,
            bytes: 0,
            alerts: Vec::new(),
            can_remove: true,
        });
    }
    items.sort_by(|a, b| {
        let rank = |kind: &str| if kind == "registry" { 1 } else { 0 };
        rank(&a.kind)
            .cmp(&rank(&b.kind))
            .then_with(|| b.bytes.cmp(&a.bytes))
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
    });
    Ok(items)
}
