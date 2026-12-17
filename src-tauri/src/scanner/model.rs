use super::*;

#[derive(Clone, Deserialize)]
pub struct Signature {
    pub id: String,
    pub name: String,
    pub category: String,
    pub processes: Vec<String>,
    pub paths: Vec<String>,
    #[serde(default)]
    pub child_prefixes: Vec<String>,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Finding {
    pub id: String,
    pub name: String,
    pub category: String,
    pub path: String,
    pub bytes: u64,
    pub files: u64,
    pub active: bool,
    pub forgotten: bool,
    pub last_used: Option<u64>,
    pub scan_incomplete: bool,
}

pub fn expand(template: &str) -> Option<PathBuf> {
    let home = dirs::home_dir()?;
    let appdata = std::env::var_os("APPDATA")
        .map(PathBuf::from)
        .unwrap_or_else(|| home.join("Library/Application Support"));
    let local = std::env::var_os("LOCALAPPDATA")
        .map(PathBuf::from)
        .unwrap_or_else(|| home.join("Library/Caches"));
    let value = template
        .replace("{home}", &home.to_string_lossy())
        .replace("{appdata}", &appdata.to_string_lossy())
        .replace("{localappdata}", &local.to_string_lossy());
    let path = PathBuf::from(value);
    if path.is_absolute() {
        Some(path)
    } else {
        None
    }
}

pub fn allowed_path(path: &Path) -> bool {
    let Ok(target) = fs::canonicalize(path) else {
        return false;
    };
    let Some(home) = dirs::home_dir().and_then(|p| fs::canonicalize(p).ok()) else {
        return false;
    };
    let app = fs::canonicalize("/Applications").ok();
    target.starts_with(&home) || app.as_ref().is_some_and(|p| target.starts_with(p))
}
/// Result of the fast pass: presence only, no recursive size walk.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Detection {
    pub id: String,
    pub name: String,
    pub category: String,
    pub active: bool,
    pub root: Option<String>,
    pub locations: usize,
    pub cli: Option<String>,
}
