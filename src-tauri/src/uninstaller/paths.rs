use super::*;

// shortcut: roots resolved once per process, an environment change needs a restart
pub(crate) fn allowed_roots() -> &'static [PathBuf] {
    static ROOTS: OnceLock<Vec<PathBuf>> = OnceLock::new();
    ROOTS.get_or_init(resolve_roots)
}

fn resolve_roots() -> Vec<PathBuf> {
    let mut roots = Vec::new();
    if let Some(home) = dirs::home_dir() {
        roots.push(home);
    }
    for var in [
        "LOCALAPPDATA",
        "APPDATA",
        "PROGRAMDATA",
        "PROGRAMFILES",
        "PROGRAMFILES(X86)",
        "PUBLIC",
    ] {
        if let Some(value) = std::env::var_os(var) {
            roots.push(PathBuf::from(value));
        }
    }
    roots
        .into_iter()
        .filter_map(|p| fs::canonicalize(p).ok())
        .collect()
}

pub(crate) fn path_allowed(path: &Path) -> bool {
    let Ok(meta) = fs::symlink_metadata(path) else {
        return false;
    };
    if meta.file_type().is_symlink() {
        return false;
    }
    let Ok(target) = fs::canonicalize(path) else {
        return false;
    };
    if target.components().count() < 3 {
        return false;
    }
    allowed_roots()
        .iter()
        .any(|root| target != *root && target.starts_with(root))
}

pub(crate) struct PathCandidate {
    pub(crate) path: PathBuf,
    pub(crate) name: String,
    pub(crate) kind: &'static str,
}

pub(crate) fn add_path(map: &mut HashMap<String, PathCandidate>, path: &Path, kind: &'static str) {
    if !path_allowed(path) {
        return;
    }
    let Ok(canon) = fs::canonicalize(path) else {
        return;
    };
    let text = canon
        .to_string_lossy()
        .strip_prefix(r"\\?\")
        .map(str::to_string)
        .unwrap_or_else(|| canon.to_string_lossy().into_owned());
    let key = text.to_lowercase();
    let name = path
        .file_name()
        .map(|n| n.to_string_lossy().into_owned())
        .unwrap_or_else(|| text.clone());
    map.entry(key).or_insert(PathCandidate {
        path: PathBuf::from(text),
        name,
        kind,
    });
}

pub(crate) fn shortcut_file(path: &Path) -> Option<String> {
    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_lowercase())?;
    if ext != "lnk" && ext != "url" {
        return None;
    }
    Some(
        path.file_stem()
            .map(|s| s.to_string_lossy().into_owned())
            .unwrap_or_default(),
    )
}
