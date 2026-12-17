use super::*;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CacheInfo {
    pub bytes: u64,
    pub files: usize,
    pub paths: Vec<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CacheClear {
    pub freed: u64,
    pub files: usize,
    pub locked: usize,
}

// Only regenerable WebView2 caches: Local Storage holds the API key and language.
const ROOT_CACHES: [&str; 4] = [
    "component_crx_cache",
    "GPUPersistentCache",
    "GrShaderCache",
    "ShaderCache",
];
const DEFAULT_CACHES: [&str; 5] = [
    "Cache",
    "Code Cache",
    "GPUCache",
    "DawnGraphiteCache",
    "DawnWebGPUCache",
];

pub fn webview_targets(root: &Path) -> Vec<PathBuf> {
    let webview = root.join("EBWebView");
    let default = webview.join("Default");
    ROOT_CACHES
        .iter()
        .map(|name| webview.join(name))
        .chain(DEFAULT_CACHES.iter().map(|name| default.join(name)))
        .collect()
}

fn targets(root: &Path) -> Vec<PathBuf> {
    let mut paths = webview_targets(root);
    if let Some(cache) = crate::reputation::cache_path() {
        paths.push(cache);
    }
    paths
}

fn stats(path: &Path) -> (u64, usize) {
    let Ok(meta) = fs::symlink_metadata(path) else {
        return (0, 0);
    };
    if meta.is_file() {
        return (meta.len(), 1);
    }
    if !meta.is_dir() {
        return (0, 0);
    }
    fs::read_dir(path)
        .map(|entries| {
            entries
                .flatten()
                .map(|entry| stats(&entry.path()))
                .fold((0, 0), |(bytes, files), (b, f)| (bytes + b, files + f))
        })
        .unwrap_or((0, 0))
}

fn remove(path: &Path) {
    if let Ok(meta) = fs::symlink_metadata(path) {
        let _ = if meta.is_dir() {
            fs::remove_dir_all(path)
        } else {
            fs::remove_file(path)
        };
    }
}

pub fn cache_info(root: &Path) -> CacheInfo {
    let mut info = CacheInfo {
        bytes: 0,
        files: 0,
        paths: Vec::new(),
    };
    for path in targets(root) {
        let (bytes, files) = stats(&path);
        if files > 0 {
            info.bytes += bytes;
            info.files += files;
            info.paths.push(path.to_string_lossy().into_owned());
        }
    }
    info
}

pub fn clear_paths(paths: &[PathBuf]) -> CacheClear {
    let before: Vec<(u64, usize)> = paths.iter().map(|path| stats(path)).collect();
    for path in paths {
        remove(path);
    }
    let mut clear = CacheClear {
        freed: 0,
        files: 0,
        locked: 0,
    };
    for (path, (bytes, files)) in paths.iter().zip(&before) {
        let (left_bytes, left_files) = stats(path);
        clear.freed += bytes.saturating_sub(left_bytes);
        clear.files += files.saturating_sub(left_files);
        if left_files > 0 {
            clear.locked += 1;
        }
    }
    clear
}

pub fn clear_cache(root: &Path) -> CacheClear {
    clear_paths(&targets(root))
}
