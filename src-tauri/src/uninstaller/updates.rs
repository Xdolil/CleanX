use super::*;

#[derive(Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowsUpdate {
    pub id: String,
    pub description: String,
    pub installed_on: String,
}

#[cfg(windows)]
pub fn windows_updates() -> Result<Vec<WindowsUpdate>, String> {
    let script = "ConvertTo-Json -Compress -InputObject @(Get-CimInstance Win32_QuickFixEngineering | ForEach-Object { [pscustomobject]@{ id = $_.HotFixID; description = $_.Description; installedOn = if ($_.InstalledOn) { $_.InstalledOn.ToString('yyyy-MM-dd') } else { '' } } })";
    let output = std::process::Command::new("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command", script])
        .output()
        .map_err(|e| format!("Impossible de lire les mises à jour Windows : {e}"))?;
    if !output.status.success() {
        return Err(format!(
            "Lecture des mises à jour impossible : {}",
            decode(&output.stderr).trim()
        ));
    }
    let text = decode(&output.stdout);
    let trimmed = text.trim();
    if trimmed.is_empty() || trimmed == "null" {
        return Ok(Vec::new());
    }
    let mut list: Vec<WindowsUpdate> =
        serde_json::from_str(trimmed).map_err(|e| format!("Réponse des mises à jour illisible : {e}"))?;
    let mut seen = HashSet::new();
    list.retain(|item| !item.id.is_empty() && seen.insert(item.id.to_lowercase()));
    list.sort_by(|a, b| {
        b.installed_on
            .cmp(&a.installed_on)
            .then_with(|| a.id.cmp(&b.id))
    });
    Ok(list)
}

#[cfg(not(windows))]
pub fn windows_updates() -> Result<Vec<WindowsUpdate>, String> {
    Ok(Vec::new())
}

pub fn uninstall_update(id: &str) -> Result<String, String> {
    if !cfg!(windows) {
        return Err("Mises à jour disponibles sur Windows uniquement".into());
    }
    let trimmed = id.trim();
    let digits = trimmed
        .strip_prefix("KB")
        .or_else(|| trimmed.strip_prefix("kb"))
        .unwrap_or(trimmed);
    if digits.is_empty() || !digits.chars().all(|c| c.is_ascii_digit()) {
        return Err("Identifiant de mise à jour invalide".into());
    }
    let kb = format!("KB{digits}");
    let wusa = std::env::var("SystemRoot")
        .map(|root| PathBuf::from(root).join("System32").join("wusa.exe"))
        .unwrap_or_else(|_| PathBuf::from(r"C:\Windows\System32\wusa.exe"));
    if !wusa.is_file() {
        return Err("wusa.exe introuvable dans Windows".into());
    }
    let exe = wusa.to_string_lossy().into_owned();
    let args = vec![
        "/uninstall".to_string(),
        format!("/kb:{digits}"),
        "/quiet".to_string(),
        "/norestart".to_string(),
    ];
    let mut cmd = std::process::Command::new(&exe);
    cmd.args(&args);
    let code = match cmd.output() {
        Ok(output) => output.status.code().unwrap_or(-1) as u32,
        Err(err) if err.raw_os_error() == Some(740) => shell_execute_runas(&exe, &args, "")?,
        Err(err) => return Err(format!("Impossible de lancer wusa.exe : {err}")),
    };
    if code == 0 || code == 3010 {
        cleaner::log_action("uninstall_update", &kb);
        return Ok(if code == 3010 {
            format!("{kb} · redémarrage requis")
        } else {
            kb
        });
    }
    Err(format!(
        "Windows n’a pas désinstallé {kb} (code 0x{:08X})",
        code as u32
    ))
}
