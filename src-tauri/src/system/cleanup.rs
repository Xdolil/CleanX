use super::*;
use rayon::prelude::*;

pub(crate) fn cache_roots() -> Vec<(PathBuf, &'static str)> {
    let mut roots = Vec::new();
    if let Some(temp) = std::env::var_os("TEMP") {
        roots.push((PathBuf::from(temp), "temp"));
    }
    if let Some(local) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
        roots.push((local.join("Temp"), "temp"));
    }
    if let Some(roaming) = std::env::var_os("APPDATA").map(PathBuf::from) {
        for app in ["Code", "Cursor", "Windsurf", "Claude"] {
            for cache in ["Cache", "Code Cache", "GPUCache"] {
                roots.push((roaming.join(app).join(cache), "appdata"));
            }
        }
    }
    roots
}

pub(crate) fn residue_roots() -> Vec<PathBuf> {
    let Some(home) = dirs::home_dir() else {
        return Vec::new();
    };
    let mut roots = vec![
        home.join(".claude/cache"),
        home.join(".claude/debug"),
        home.join(".codex/cache"),
        home.join(".codex/tmp"),
        home.join(".codex/.tmp"),
        home.join(".local/share/opencode/log"),
        home.join(".local/share/opencode/tool-output"),
        // Local inference engines: regenerable binaries and caches only
        // (never config.json, identity, chats or downloaded models).
        home.join(".magnitude/cli"),
        home.join(".magnitude/cache"),
        home.join(".magnitude/logs"),
        home.join(".magnitude/update-downloads"),
        home.join(".magnitude/updates"),
    ];
    if let Some(local) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
        for app in ["Claude", "OpenCode", "Codex"] {
            for cache in ["Cache", "Code Cache", "GPUCache"] {
                roots.push(local.join(app).join(cache));
            }
        }
        roots.push(local.join("Programs").join("Magnitude CLI"));
        roots.push(local.join("Strata").join("components"));
    }
    roots
}

pub fn residue_candidates() -> Vec<Candidate> {
    residue_roots()
        .into_iter()
        .filter(|path| path.exists() && !path.is_symlink() && crate::scanner::allowed_path(path))
        .map(|path| Candidate {
            name: path
                .parent()
                .and_then(Path::file_name)
                .unwrap_or_default()
                .to_string_lossy()
                .into_owned()
                + " / "
                + &path.file_name().unwrap_or_default().to_string_lossy(),
            path: path.to_string_lossy().into_owned(),
            category: "ai-residue".into(),
            bytes: size(&path),
        })
        .collect()
}

pub fn residue_target(path: &Path) -> bool {
    if path.is_symlink() || !path.exists() || !crate::scanner::allowed_path(path) {
        return false;
    }
    let Ok(target) = fs::canonicalize(path) else {
        return false;
    };
    residue_roots()
        .into_iter()
        .filter_map(|root| fs::canonicalize(root).ok())
        .any(|root| root == target)
}

pub fn cleanup_candidates() -> Vec<Candidate> {
    if !cfg!(windows) {
        return Vec::new();
    }
    let mut entries = Vec::new();
    let mut seen = HashSet::new();
    for (root, category) in cache_roots() {
        let Ok(dir) = fs::read_dir(root) else {
            continue;
        };
        for entry in dir.flatten() {
            let path = entry.path();
            if !seen.insert(path.clone()) {
                continue;
            }
            if entry.file_type().is_ok_and(|t| t.is_symlink()) {
                continue;
            }
            let name = entry.file_name().to_string_lossy().into_owned();
            entries.push((path, name, category));
        }
    }
    // Sizing walks every folder under Temp, so measure entries in parallel.
    let mut items: Vec<Candidate> = entries
        .into_par_iter()
        .map(|(path, name, category)| Candidate {
            bytes: size(&path),
            path: path.to_string_lossy().into_owned(),
            name,
            category: category.into(),
        })
        .collect();
    items.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    items
}

pub fn cleanup_target(path: &Path) -> bool {
    if !cfg!(windows) {
        return false;
    }
    let Ok(target) = fs::canonicalize(path) else {
        return false;
    };
    cache_roots()
        .into_iter()
        .filter_map(|(root, _)| fs::canonicalize(root).ok())
        .any(|root| target.parent() == Some(root.as_path()))
}

pub fn recent_cleanup(path: &Path) -> bool {
    WalkDir::new(path)
        .follow_links(false)
        .into_iter()
        .filter_map(Result::ok)
        .filter_map(|entry| entry.metadata().ok())
        .filter_map(|meta| meta.modified().ok())
        .any(|time| {
            SystemTime::now().duration_since(time).unwrap_or_default() < Duration::from_secs(86400)
        })
}
