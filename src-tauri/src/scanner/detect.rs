use super::*;

/// Index of executable names found on PATH, mapped to their first full path.
/// Reading PATH directories is faster than spawning `where.exe` per tool.
pub(crate) fn path_binaries() -> HashMap<String, String> {
    let mut index = HashMap::new();
    let Some(raw) = std::env::var_os("PATH") else {
        return index;
    };
    for dir in std::env::split_paths(&raw) {
        let Ok(entries) = fs::read_dir(&dir) else {
            continue;
        };
        for entry in entries.flatten() {
            let path = entry.path();
            let name = entry.file_name().to_string_lossy().to_lowercase();
            let stem = [".exe", ".cmd", ".bat", ".com", ".ps1"]
                .iter()
                .find_map(|ext| name.strip_suffix(ext))
                .unwrap_or(&name);
            if stem.is_empty() || !path.is_file() {
                continue;
            }
            index
                .entry(stem.to_string())
                .or_insert_with(|| path.to_string_lossy().into_owned());
        }
    }
    index
}

/// True when several signatures list the same process name, so a PATH hit or
/// a running process alone cannot tell them apart.
pub(crate) fn shared_process(claims: &HashMap<String, usize>, name: &str) -> bool {
    claims.get(&name.to_lowercase()).is_some_and(|n| *n > 1)
}

/// Fast detection pass for the overview: existence checks and PATH lookups
/// only. Directory sizes stay in [`scan`] because measuring is the slow part.
pub fn detect() -> Result<Vec<Detection>, String> {
    let running: HashSet<String> = process_names()?
        .processes()
        .values()
        .map(|p| {
            p.name()
                .to_string_lossy()
                .to_lowercase()
                .trim_end_matches(".exe")
                .to_string()
        })
        .collect();
    let binaries = path_binaries();
    let sigs = signatures()?;
    // A process name shared by two signatures (for example `claude`, used by
    // both Claude Desktop and Claude Code) cannot prove which product is
    // installed on its own, so it only counts when the folders of that
    // signature also exist.
    let mut claims: HashMap<String, usize> = HashMap::new();
    for sig in sigs {
        for name in &sig.processes {
            *claims.entry(name.to_lowercase()).or_default() += 1;
        }
    }
    let mut found: Vec<Detection> = sigs
        .iter()
        .filter_map(|sig| {
            let paths: Vec<PathBuf> = sig
                .paths
                .iter()
                .filter_map(|p| expand(p))
                .filter(|p| p.exists())
                .collect();
            let usable = |name: &String| {
                !paths.is_empty() || !shared_process(&claims, name)
            };
            let cli = sig
                .processes
                .iter()
                .filter(|name| usable(name))
                .filter_map(|name| binaries.get(&name.to_lowercase()).cloned())
                .next();
            if paths.is_empty() && cli.is_none() {
                return None;
            }
            let active = sig.processes.iter().filter(|name| usable(name)).any(|name| {
                running.contains(&name.to_lowercase().trim_end_matches(".exe").to_string())
            });
            Some(Detection {
                id: sig.id.clone(),
                name: sig.name.clone(),
                category: sig.category.clone(),
                active,
                root: paths
                    .first()
                    .map(|p| p.to_string_lossy().into_owned()),
                locations: paths.len(),
                cli,
            })
        })
        .collect();
    found.sort_by(|a, b| a.category.cmp(&b.category).then(a.name.cmp(&b.name)));
    Ok(found)
}
