use super::*;


fn app(publisher: &str, location: &str, uninstaller: &str) -> uninstaller::Software {
    uninstaller::Software {
        key: "HKCU\\Software\\Test".into(),
        name: "Test".into(),
        publisher: publisher.into(),
        version: "1.0".into(),
        install_location: location.into(),
        uninstall_string: uninstaller.into(),
        quiet_uninstall_string: String::new(),
        estimated_bytes: 0,
        install_date: String::new(),
        display_icon: String::new(),
        system_wide: false,
    }
}

#[test]
fn local_trust_separates_known_vendors_from_temp_installs() {
    let good = local_trust(&app(
        "Microsoft Corporation",
        "C:\\Program Files\\Microsoft",
        "MsiExec.exe /X{1}",
    ));
    assert_eq!(good.label, "verified");
    assert!(good.score >= 70);
    let unknown = local_trust(&app(
        "Small Vendor",
        "C:\\Program Files\\Small",
        "\"C:\\Program Files\\Small\\unins000.exe\"",
    ));
    assert_eq!(unknown.label, "unknown");
    let bad = local_trust(&app("", "C:\\Users\\me\\AppData\\Local\\Temp\\x", ""));
    assert_eq!(bad.label, "suspicious");
    assert!(bad.score < 45);
}

#[test]
fn vt_stats_map_to_a_score() {
    let clean = parse_vt(
        200,
        r#"{"data":{"attributes":{"last_analysis_stats":{"malicious":0,"suspicious":0,"undetected":60,"harmless":12}}}}"#,
    );
    assert_eq!(clean.status, "clean");
    assert_eq!(clean.total, 72);
    let detected = parse_vt(
        200,
        r#"{"data":{"attributes":{"last_analysis_stats":{"malicious":2,"suspicious":1,"undetected":69,"harmless":0}}}}"#,
    );
    assert_eq!(detected.status, "detected");
    assert_eq!(detected.malicious + detected.suspicious, 3);
    let missing = parse_vt(404, r#"{"error":{"code":"NotFoundError","message":"File not found"}}"#);
    assert_eq!(missing.status, "unknown");
    let quota = parse_vt(429, r#"{"error":{"code":"QuotaExceededError"}}"#);
    assert_eq!(quota.status, "rateLimited");
    let bad_key = parse_vt(401, r#"{"error":{"code":"WrongCredentialsError"}}"#);
    assert_eq!(bad_key.status, "badKey");
}

#[test]
fn api_key_must_be_plain() {
    assert!(!valid_key("short"));
    assert!(!valid_key("aaaaaaaaaaaaaaaaaaaaaaaa\"\nheader=x"));
    assert!(valid_key("0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"));
}
