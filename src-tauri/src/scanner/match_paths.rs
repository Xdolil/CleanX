use super::*;

pub fn matched(path: &Path) -> bool {
    let Ok(target) = fs::canonicalize(path) else {
        return false;
    };
    signatures().ok().into_iter().flatten().any(|s| {
        s.paths.iter().filter_map(|p| expand(p)).any(|p| {
            if s.child_prefixes.is_empty() {
                return fs::canonicalize(p).is_ok_and(|p| p == target);
            }
            let is_child = path
                .parent()
                .and_then(|parent| fs::canonicalize(parent).ok())
                .is_some_and(|parent| fs::canonicalize(&p).is_ok_and(|root| root == parent));
            is_child
                && path.file_name().is_some_and(|name| {
                    s.child_prefixes
                        .iter()
                        .any(|prefix| name.to_string_lossy().to_lowercase().starts_with(prefix))
                })
        })
    })
}

fn owns_running(system: &System, target: &Path) -> bool {
    signatures().ok().into_iter().flatten().any(|s| {
        let owns = s.paths.iter().filter_map(|p| expand(p)).any(|p| {
            fs::canonicalize(p).is_ok_and(|root| {
                target == root
                    || (!s.child_prefixes.is_empty() && target.parent() == Some(root.as_path()))
            })
        });
        owns && s.processes.iter().any(|name| {
            system.processes().values().any(|p| {
                p.name().to_string_lossy().eq_ignore_ascii_case(name)
                    || p.name()
                        .to_string_lossy()
                        .eq_ignore_ascii_case(&format!("{name}.exe"))
            })
        })
    })
}

pub fn active_for(path: &Path) -> bool {
    let Ok(target) = fs::canonicalize(path) else {
        return false;
    };
    let Ok(system) = process_names() else {
        return true;
    };
    owns_running(&system, &target)
}

/// Same check as [`active_for`] for several paths, with one process snapshot.
pub fn active_any(paths: &[PathBuf]) -> bool {
    let targets: Vec<PathBuf> = paths
        .iter()
        .filter_map(|p| fs::canonicalize(p).ok())
        .collect();
    if targets.is_empty() {
        return false;
    }
    let Ok(system) = process_names() else {
        return true;
    };
    targets.iter().any(|target| owns_running(&system, target))
}
