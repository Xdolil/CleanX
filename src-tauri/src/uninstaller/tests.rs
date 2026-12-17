use super::*;


#[test]
fn reg_query_parser_reads_values_and_skips_noise() {
    let sample = "\r\nHKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\App\r\n    DisplayName    REG_SZ    Example App (x64)\r\n    Publisher    REG_SZ    Example Corp\r\n    UninstallString    REG_SZ    \"C:\\Program Files\\Example\\uninst.exe\" /allusers\r\n    EstimatedSize    REG_DWORD    0x100\r\n    SystemComponent    REG_DWORD    0x0\r\n\r\nHKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Upd\r\n    DisplayName    REG_SZ    Security Update for Windows\r\n    ReleaseType    REG_SZ    Security Update\r\n    UninstallString    REG_SZ    wusa.exe\r\n\r\nHKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Hidden\r\n    DisplayName    REG_SZ    Hidden Component\r\n    SystemComponent    REG_DWORD    0x1\r\n    UninstallString    REG_SZ    x.exe\r\n";
    let blocks = parse_reg_blocks(sample);
    let apps: Vec<_> = blocks.iter().filter_map(software_from_block).collect();
    assert_eq!(apps.len(), 1);
    assert_eq!(apps[0].name, "Example App (x64)");
    assert_eq!(apps[0].publisher, "Example Corp");
    assert_eq!(apps[0].estimated_bytes, 0x100 * 1024);
    assert!(apps[0].uninstall_string.contains("uninst.exe"));
    assert!(apps[0].system_wide);
}

#[test]
fn matcher_targets_product_names_not_shared_vendors() {
    let google = Matcher::new("Google Chrome", "Google LLC");
    assert!(google.matches_name("Chrome"));
    assert!(google.matches_name("Google Chrome"));
    assert!(!google.matches_name("Google"));
    assert!(google.matches_vendor("Google"));

    let firefox = Matcher::new("Mozilla Firefox (x64 en-US)", "Mozilla");
    assert!(firefox.matches_name("Firefox"));
    assert!(firefox.matches_name("Mozilla Firefox"));
    assert!(!firefox.matches_name("Thunderbird"));

    let zip = Matcher::new("7-Zip 23.01 (x64)", "Igor Pavlov");
    assert!(zip.matches_name("7-Zip"));
}

#[test]
fn command_split_keeps_quoted_paths() {
    let (exe, args) = split_command("\"C:\\Program Files\\App\\unins000.exe\" /SILENT /NORESTART");
    assert_eq!(exe, "C:\\Program Files\\App\\unins000.exe");
    assert_eq!(args, vec!["/SILENT", "/NORESTART"]);
    let (exe, args) = split_command("MsiExec.exe /I{1234}");
    assert_eq!(exe, "MsiExec.exe");
    assert_eq!(args, vec!["/I{1234}"]);
    assert_eq!(msi_uninstall("MsiExec.exe /I{1234}"), "MsiExec.exe /X{1234}");
}

#[test]
fn protected_roots_are_not_leftovers() {
    if let Some(home) = dirs::home_dir() {
        assert!(!path_allowed(&home));
    }
    assert!(!valid_leftover_registry_key("HKEY_LOCAL_MACHINE\\SOFTWARE"));
    assert!(!uninstall_key_ok("HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\"));
}

#[test]
fn icon_encoder_writes_png_and_checksums() {
    assert_eq!(crc32(b"IEND"), 0xae42_6082);
    assert_eq!(adler32(b"Wikipedia"), 0x11e6_0398);
    let rgba = vec![255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 128, 255, 255, 255, 0];
    let url = png_data_url(2, 2, &rgba);
    assert!(url.starts_with("data:image/png;base64,iVBORw0KGgo"));
    assert_eq!(base64(b"Man"), "TWFu");
    assert_eq!(base64(b"Ma"), "TWE=");
}

#[test]
fn icon_value_strips_quotes_and_index() {
    let file = std::env::temp_dir().join("cleanx-icon-test.exe");
    fs::write(&file, b"x").unwrap();
    let raw = format!("\"{}\",0", file.display());
    assert_eq!(icon_value_path(&raw), Some(file.clone()));
    assert_eq!(icon_value_path(&format!("{},-101", file.display())), Some(file.clone()));
    assert!(icon_value_path("C:\\missing\\cleanx-icon-test.exe,0").is_none());
    let _ = fs::remove_file(&file);
}

#[cfg(windows)]
#[test]
fn extracts_a_real_windows_icon() {
    let notepad = Path::new("C:\\Windows\\System32\\notepad.exe");
    if !notepad.is_file() {
        return;
    }
    let url = extract_icon_png(notepad).expect("icon from notepad");
    assert!(url.starts_with("data:image/png;base64,"));
    assert!(url.len() > 300);
}

#[test]
fn missing_uninstaller_paths_are_detected() {
    assert!(exe_missing("C:\\does-not-exist-cleanx\\uninst.exe", ""));
    assert!(!exe_missing("msiexec.exe", ""));
    let dir = std::env::temp_dir();
    let file = dir.join("cleanx-uninst-test.exe");
    fs::write(&file, b"x").unwrap();
    assert!(!exe_missing(&file.to_string_lossy(), ""));
    assert!(!exe_missing("cleanx-uninst-test.exe", &dir.to_string_lossy()));
    let _ = fs::remove_file(&file);
}

#[test]
fn update_ids_are_validated() {
    assert!(uninstall_update("KB; calc").is_err());
    assert!(uninstall_update("").is_err());
}

#[cfg(windows)]
#[test]
fn windows_updates_are_listed() {
    let list = windows_updates().unwrap();
    for item in &list {
        assert!(!item.id.is_empty());
    }
}

#[cfg(windows)]
#[test]
fn restore_point_script_quotes_names_and_paths() {
    let script = restore_point_script("Bob's\nApp", Path::new("C:\\tmp\\it's.txt"));
    assert!(script.contains("Checkpoint-Computer"));
    assert!(script.contains("-Description 'CleanX - Bob''sApp'"));
    assert!(script.contains("C:\\tmp\\it''s.txt"));
    assert!(!script.contains('\n'));
    assert!(utf16_base64("ok").len() % 4 == 0);
}

