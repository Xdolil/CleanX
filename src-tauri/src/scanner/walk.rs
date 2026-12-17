use super::*;

/// Process list with names only: `new_all` also reads memory, CPU and disk usage per process.
pub(crate) fn process_names() -> Result<System, String> {
    System::new_with_specifics(
        RefreshKind::nothing().with_processes(ProcessRefreshKind::nothing()),
    )
    .map_err(|e| e.to_string())
}

pub fn scan() -> Result<Vec<Finding>, String> {
    let system = process_names()?;
    let running: HashSet<String> = system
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
    let candidates: Vec<_> = signatures()?
        .into_iter()
        .flat_map(|s| {
            s.paths
                .clone()
                .into_iter()
                .filter_map(move |p| expand(&p).map(|p| (s.clone(), p)))
                .flat_map(|(sig, path)| {
                    if sig.child_prefixes.is_empty() {
                        return vec![(sig, path)];
                    }
                    fs::read_dir(path)
                        .ok()
                        .into_iter()
                        .flatten()
                        .filter_map(|entry| entry.ok())
                        .filter(|entry| {
                            sig.child_prefixes.iter().any(|prefix| {
                                entry
                                    .file_name()
                                    .to_string_lossy()
                                    .to_lowercase()
                                    .starts_with(prefix)
                            })
                        })
                        .map(|entry| (sig.clone(), entry.path()))
                        .collect()
                })
        })
        .collect();
    let roots: HashSet<PathBuf> = candidates.iter().map(|(_, p)| p.clone()).collect();
    let mut found: Vec<Finding> = candidates
        .par_iter()
        .filter_map(|(sig, path)| {
            if !path.exists() || !allowed_path(path) {
                return None;
            }
            let active = sig.processes.iter().any(|name| {
                running.contains(&name.to_lowercase().trim_end_matches(".exe").to_string())
            });
            let mut bytes = 0u64;
            let mut files = 0u64;
            let mut latest = None;
            let mut incomplete = false;
            let mut walk = WalkDir::new(path).follow_links(false).into_iter();
            while let Some(item) = walk.next() {
                let Ok(entry) = item else {
                    incomplete = true;
                    continue;
                };
                if entry.path() != path && roots.contains(entry.path()) {
                    walk.skip_current_dir();
                    continue;
                }
                if entry.path_is_symlink() {
                    continue;
                }
                let Ok(meta) = entry.metadata() else {
                    incomplete = true;
                    continue;
                };
                if meta.is_file() {
                    bytes = bytes.saturating_add(meta.len());
                    files += 1;
                }
                let used = meta.modified().ok().or_else(|| meta.accessed().ok());
                if let Some(t) = used {
                    latest = Some(latest.map_or(t, |old: SystemTime| old.max(t)));
                }
            }
            let forgotten = !active
                && latest.is_some_and(|t| {
                    SystemTime::now().duration_since(t).unwrap_or_default()
                        > Duration::from_secs(180 * 86400)
                });
            Some(Finding {
                id: sig.id.clone(),
                name: sig.name.clone(),
                category: sig.category.clone(),
                path: path.to_string_lossy().into_owned(),
                bytes,
                files,
                active,
                forgotten,
                last_used: latest
                    .and_then(|t| t.duration_since(SystemTime::UNIX_EPOCH).ok())
                    .map(|d| d.as_secs()),
                scan_incomplete: incomplete,
            })
        })
        .collect();
    found.sort_by(|a, b| a.name.cmp(&b.name).then(a.path.cmp(&b.path)));
    Ok(found)
}
