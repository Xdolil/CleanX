use super::*;

#[cfg(windows)]
pub(crate) fn restore_point_script(name: &str, out: &Path) -> String {
    let label: String = name.chars().filter(|c| !c.is_control()).take(80).collect();
    let description = format!("CleanX - {}", label.trim()).replace('\'', "''");
    let path = out.to_string_lossy().replace('\'', "''");
    format!("$ErrorActionPreference='Stop'; try {{ Checkpoint-Computer -Description '{description}' -RestorePointType 'MODIFY_SETTINGS' -ErrorAction Stop | Out-Null; Set-Content -LiteralPath '{path}' -Value 'ok' -Encoding UTF8; exit 0 }} catch {{ Set-Content -LiteralPath '{path}' -Value $_.Exception.Message -Encoding UTF8; exit 1 }}")
}

#[cfg(windows)]
pub(crate) fn utf16_base64(script: &str) -> String {
    let bytes: Vec<u8> = script
        .encode_utf16()
        .flat_map(|unit| unit.to_le_bytes())
        .collect();
    base64(&bytes)
}

#[cfg(windows)]
pub(crate) fn is_admin() -> bool {
    #[link(name = "shell32")]
    extern "system" {
        fn IsUserAnAdmin() -> i32;
    }
    unsafe { IsUserAnAdmin() != 0 }
}

#[cfg(windows)]
pub fn create_restore_point(name: &str) -> Result<String, String> {
    let label = format!("CleanX - {}", name.trim());
    let out = std::env::temp_dir().join(format!("cleanx-restore-{}.txt", std::process::id()));
    let _ = fs::remove_file(&out);
    let args = [
        "-NoProfile".to_string(),
        "-NonInteractive".to_string(),
        "-EncodedCommand".to_string(),
        utf16_base64(&restore_point_script(name, &out)),
    ];
    // Checkpoint-Computer needs an elevated token; reuse the UAC prompt the uninstaller path already uses.
    let code = if is_admin() {
        std::process::Command::new("powershell")
            .args(&args)
            .output()
            .map_err(|e| format!("Impossible de lancer PowerShell : {e}"))?
            .status
            .code()
            .unwrap_or(1) as u32
    } else {
        shell_execute_runas("powershell.exe", &args, "")?
    };
    let message = fs::read_to_string(&out)
        .map(|text| text.trim_start_matches('\u{feff}').trim().to_string())
        .unwrap_or_default();
    let _ = fs::remove_file(&out);
    if code == 0 {
        cleaner::log_action("create_restore_point", &label);
        return Ok(label);
    }
    Err(if message.is_empty() {
        format!("Point de restauration non créé (code {code})")
    } else {
        format!("Point de restauration non créé : {message}")
    })
}

#[cfg(not(windows))]
pub fn create_restore_point(_name: &str) -> Result<String, String> {
    Err("Point de restauration disponible sur Windows uniquement".into())
}
