use super::*;

pub(crate) fn file_candidates(app: &Software, matcher: &Matcher) -> Vec<PathCandidate> {
    let mut map: HashMap<String, PathCandidate> = HashMap::new();
    if !app.install_location.is_empty() {
        let path = PathBuf::from(&app.install_location);
        if path.is_dir() {
            add_path(&mut map, &path, "folder");
        }
    }
    let raw_command = if !app.uninstall_string.is_empty() {
        &app.uninstall_string
    } else {
        &app.quiet_uninstall_string
    };
    let (exe, _) = split_command(raw_command);
    if exe.to_lowercase().ends_with(".exe") {
        if let Some(parent) = Path::new(&exe).parent() {
            if parent.is_dir() {
                add_path(&mut map, parent, "folder");
            }
        }
    }
    let mut roots: Vec<PathBuf> = Vec::new();
    if let Some(home) = dirs::home_dir() {
        roots.push(home);
    }
    if let Some(value) = std::env::var_os("LOCALAPPDATA") {
        let local = PathBuf::from(value);
        roots.push(local.join("Programs"));
        roots.push(local);
    }
    for var in ["APPDATA", "PROGRAMDATA", "PROGRAMFILES", "PROGRAMFILES(X86)"] {
        if let Some(value) = std::env::var_os(var) {
            roots.push(PathBuf::from(value));
        }
    }
    for root in roots {
        let Ok(entries) = fs::read_dir(&root) else {
            continue;
        };
        for entry in entries.flatten() {
            let Ok(ft) = entry.file_type() else {
                continue;
            };
            if ft.is_symlink() {
                continue;
            }
            let name = entry.file_name().to_string_lossy().into_owned();
            let path = entry.path();
            if matcher.matches_name(&name) {
                add_path(&mut map, &path, if ft.is_dir() { "folder" } else { "file" });
            } else if ft.is_dir() && matcher.matches_vendor(&name) {
                let Ok(children) = fs::read_dir(&path) else {
                    continue;
                };
                for child in children.flatten() {
                    let Ok(cft) = child.file_type() else {
                        continue;
                    };
                    if cft.is_symlink() {
                        continue;
                    }
                    let cname = child.file_name().to_string_lossy().into_owned();
                    if matcher.matches_name(&cname) {
                        add_path(
                            &mut map,
                            &child.path(),
                            if cft.is_dir() { "folder" } else { "file" },
                        );
                    }
                }
            }
        }
    }
    let mut shortcut_roots: Vec<PathBuf> = Vec::new();
    if let Some(value) = std::env::var_os("APPDATA") {
        shortcut_roots.push(
            PathBuf::from(value).join("Microsoft").join("Windows").join("Start Menu").join("Programs"),
        );
    }
    if let Some(value) = std::env::var_os("PROGRAMDATA") {
        shortcut_roots.push(
            PathBuf::from(value).join("Microsoft").join("Windows").join("Start Menu").join("Programs"),
        );
    }
    for root in shortcut_roots {
        if !root.is_dir() {
            continue;
        }
        for entry in WalkDir::new(&root)
            .follow_links(false)
            .max_depth(3)
            .into_iter()
            .filter_map(Result::ok)
        {
            if !entry.file_type().is_file() {
                continue;
            }
            if let Some(stem) = shortcut_file(entry.path()) {
                if matcher.matches_name(&stem) {
                    add_path(&mut map, entry.path(), "file");
                }
            }
        }
    }
    let mut desktops: Vec<PathBuf> = Vec::new();
    if let Some(value) = std::env::var_os("USERPROFILE") {
        desktops.push(PathBuf::from(value).join("Desktop"));
    }
    if let Some(value) = std::env::var_os("PUBLIC") {
        desktops.push(PathBuf::from(value).join("Desktop"));
    }
    for desktop in desktops {
        let Ok(entries) = fs::read_dir(&desktop) else {
            continue;
        };
        for entry in entries.flatten() {
            let Ok(ft) = entry.file_type() else {
                continue;
            };
            if !ft.is_file() || ft.is_symlink() {
                continue;
            }
            if let Some(stem) = shortcut_file(&entry.path()) {
                if matcher.matches_name(&stem) {
                    add_path(&mut map, &entry.path(), "file");
                }
            }
        }
    }
    let paths: Vec<PathBuf> = map.values().map(|c| c.path.clone()).collect();
    map.retain(|_, c| {
        !paths
            .iter()
            .any(|other| *other != c.path && c.path.starts_with(other))
    });
    map.into_values().collect()
}
