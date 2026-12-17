use super::*;

/// Folder name used before the CleanX rebrand; migrated once on first run.
const LEGACY_DIR: &str = "ai-sweep-vault";

pub(crate) fn base() -> Result<PathBuf, String> {
    let data = dirs::data_local_dir().ok_or("Dossier de données introuvable")?;
    let p = data.join("cleanx");
    let legacy = data.join(LEGACY_DIR);
    // One-time, non-destructive move of the previous data folder so the
    // vault, quarantine and audit log are preserved across the rename.
    if !p.exists() && legacy.is_dir() {
        fs::rename(&legacy, &p).map_err(|e| e.to_string())?;
    }
    fs::create_dir_all(&p).map_err(|e| e.to_string())?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&p, fs::Permissions::from_mode(0o700)).map_err(|e| e.to_string())?;
    }
    Ok(p)
}

pub(crate) fn vault_root() -> Result<PathBuf, String> {
    base()
}
