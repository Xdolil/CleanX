use super::*;

pub(crate) fn icon_cache() -> &'static Mutex<HashMap<String, Option<String>>> {
    static C: OnceLock<Mutex<HashMap<String, Option<String>>>> = OnceLock::new();
    C.get_or_init(|| Mutex::new(HashMap::new()))
}

pub(crate) fn expand_env(raw: &str) -> String {
    let trimmed = raw.trim();
    if let Some(rest) = trimmed.strip_prefix('%') {
        if let Some(end) = rest.find('%') {
            if let Ok(value) = std::env::var(&rest[..end]) {
                return format!("{}{}", value, &rest[end + 1..]);
            }
        }
    }
    trimmed.to_string()
}

pub(crate) fn icon_value_path(raw: &str) -> Option<PathBuf> {
    let expanded = expand_env(raw);
    let trimmed = expanded.trim();
    let without_index = match trimmed.rfind(',') {
        Some(i)
            if i + 1 < trimmed.len()
                && !trimmed[i + 1..].trim().trim_start_matches('-').is_empty()
                && trimmed[i + 1..]
                    .trim()
                    .trim_start_matches('-')
                    .chars()
                    .all(|c| c.is_ascii_digit()) =>
        {
            &trimmed[..i]
        }
        _ => trimmed,
    };
    let path = PathBuf::from(without_index.trim().trim_matches('"').trim());
    path.is_file().then_some(path)
}

pub(crate) fn find_exe_in(folder: &Path) -> Option<PathBuf> {
    let mut exes: Vec<PathBuf> = fs::read_dir(folder)
        .ok()?
        .filter_map(|entry| entry.ok())
        .map(|entry| entry.path())
        .filter(|path| {
            path.is_file()
                && path
                    .extension()
                    .map(|ext| ext.eq_ignore_ascii_case("exe"))
                    .unwrap_or(false)
        })
        .collect();
    exes.sort();
    exes.into_iter().find(|path| {
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().to_lowercase())
            .unwrap_or_default();
        !name.starts_with("unins") && !name.starts_with("uninstall")
    })
}

pub(crate) fn primary_file(app: &Software) -> Option<PathBuf> {
    if let Some(path) = icon_value_path(&app.display_icon) {
        return Some(path);
    }
    if !app.install_location.is_empty() {
        if let Some(path) = find_exe_in(Path::new(&app.install_location)) {
            return Some(path);
        }
    }
    let command = if app.uninstall_string.is_empty() {
        &app.quiet_uninstall_string
    } else {
        &app.uninstall_string
    };
    let (program, _) = split_command(command);
    icon_value_path(&program)
}

pub(crate) fn icon_source(app: &Software) -> Option<PathBuf> {
    if let Some(path) = icon_value_path(&app.display_icon) {
        return Some(path);
    }
    let command = if app.uninstall_string.is_empty() {
        &app.quiet_uninstall_string
    } else {
        &app.uninstall_string
    };
    let (program, _) = split_command(command);
    if let Some(path) = icon_value_path(&program) {
        return Some(path);
    }
    if !app.install_location.is_empty() {
        return find_exe_in(Path::new(&app.install_location));
    }
    None
}

pub(crate) fn icon_for_path(path: &Path) -> Option<String> {
    let cache_key = path.to_string_lossy().to_lowercase();
    if let Ok(cache) = icon_cache().lock() {
        if let Some(hit) = cache.get(&cache_key) {
            return hit.clone();
        }
    }
    let data = extract_icon_png(path);
    if let Ok(mut cache) = icon_cache().lock() {
        cache.insert(cache_key, data.clone());
    }
    data
}

#[cfg(windows)]
pub(crate) fn extract_icon_png(path: &Path) -> Option<String> {
    let (width, height, rgba) = win_icon::extract(path)?;
    Some(png_data_url(width, height, &rgba))
}

#[cfg(not(windows))]
pub(crate) fn extract_icon_png(_path: &Path) -> Option<String> {
    None
}

#[cfg(windows)]
pub fn app_icons(keys: &[String]) -> Result<HashMap<String, String>, String> {
    let icons: HashMap<String, String> = keys
        .par_iter()
        .filter_map(|key| {
            let app = lookup(key)?;
            let source = icon_source(&app)?;
            Some((key.clone(), icon_for_path(&source)?))
        })
        .collect();
    Ok(icons)
}

#[cfg(not(windows))]
pub fn app_icons(_keys: &[String]) -> Result<HashMap<String, String>, String> {
    Ok(HashMap::new())
}
