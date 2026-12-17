use super::*;

pub(crate) fn snapshots() -> &'static Mutex<HashMap<String, Software>> {
    static S: OnceLock<Mutex<HashMap<String, Software>>> = OnceLock::new();
    S.get_or_init(|| Mutex::new(HashMap::new()))
}

pub(crate) fn uninstalled_keys() -> &'static Mutex<HashSet<String>> {
    static S: OnceLock<Mutex<HashSet<String>>> = OnceLock::new();
    S.get_or_init(|| Mutex::new(HashSet::new()))
}

pub(crate) fn remember(app: &Software) {
    if let Ok(mut map) = snapshots().lock() {
        map.insert(app.key.clone(), app.clone());
    }
}

pub(crate) fn lookup(key: &str) -> Option<Software> {
    snapshot_for(key).or_else(|| software_for_key(key).ok())
}

pub(crate) fn snapshot_for(key: &str) -> Option<Software> {
    let map = snapshots().lock().ok()?;
    if let Some(app) = map.get(key) {
        return Some(app.clone());
    }
    map.values()
        .find(|s| s.key.eq_ignore_ascii_case(key))
        .cloned()
}

pub(crate) fn mark_uninstalled(key: &str) {
    if let Ok(mut set) = uninstalled_keys().lock() {
        set.insert(key.to_lowercase());
    }
}

pub(crate) fn was_uninstalled(key: &str) -> bool {
    uninstalled_keys()
        .lock()
        .map(|set| set.contains(&key.to_lowercase()))
        .unwrap_or(false)
}
