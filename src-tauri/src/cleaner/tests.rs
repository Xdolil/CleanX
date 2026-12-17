use super::*;

#[test]
fn quarantine_ids_reject_empty_and_path_traversal() {
    assert!(valid_quarantine_id("q-123"));
    assert!(!valid_quarantine_id("q-"));
    assert!(!valid_quarantine_id("q-../123"));
    assert!(!valid_quarantine_id("q-1/2"));
}
#[test]
fn cache_clear_removes_webview_caches_only() {
    let root = std::env::temp_dir().join(format!("cleanx-cache-{}", std::process::id()));
    let cache = root.join("EBWebView/Default/Cache");
    let storage = root.join("EBWebView/Default/Local Storage");
    fs::create_dir_all(&cache).unwrap();
    fs::create_dir_all(&storage).unwrap();
    fs::write(cache.join("data.bin"), b"1234").unwrap();
    fs::write(storage.join("leveldb.ldb"), b"keep").unwrap();
    let cleared = clear_paths(&webview_targets(&root));
    assert_eq!((cleared.freed, cleared.locked), (4, 0));
    assert!(!cache.exists());
    assert!(storage.join("leveldb.ldb").exists());
    fs::remove_dir_all(root).unwrap();
}
