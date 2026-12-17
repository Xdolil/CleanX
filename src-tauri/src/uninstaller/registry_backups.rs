use super::*;

pub fn registry_backups() -> Result<Vec<RegistryBackup>, String> {
    if !cfg!(windows) {
        return Ok(Vec::new());
    }
    let db = registry_db()?;
    let mut query = db
        .prepare("SELECT id, reg_key, created FROM registry_backups ORDER BY created DESC")
        .map_err(|e| e.to_string())?;
    let rows = query
        .query_map([], |r| {
            Ok(RegistryBackup {
                id: r.get(0)?,
                key: r.get(1)?,
                created: r.get(2)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

pub(crate) fn valid_backup_id(id: &str) -> bool {
    id.starts_with("r-") && id.len() > 2 && id[2..].chars().all(|c| c.is_ascii_digit())
}

pub fn restore_registry_backup(id: &str) -> Result<(), String> {
    if !valid_backup_id(id) {
        return Err("Identifiant de sauvegarde invalide".into());
    }
    let db = registry_db()?;
    let (key, backup): (String, String) = db
        .query_row(
            "SELECT reg_key, backup FROM registry_backups WHERE id=?1",
            [id],
            |r| Ok((r.get(0)?, r.get(1)?)),
        )
        .map_err(|e| e.to_string())?;
    let root = fs::canonicalize(cleaner::vault_root()?.join("vault").join("registry-backups"))
        .map_err(|e| e.to_string())?;
    let canonical = fs::canonicalize(&backup).map_err(|e| format!("Sauvegarde introuvable : {e}"))?;
    if !canonical.starts_with(&root) {
        return Err("Sauvegarde hors du coffre".into());
    }
    let backup_path = canonical.to_string_lossy().into_owned();
    let out = reg_action(&["import", &backup_path])?;
    if !out.status.success() {
        return Err(format!(
            "Restauration du registre impossible : {}",
            decode(&out.stderr).trim()
        ));
    }
    cleaner::log_action("restore_registry_backup", &key);
    Ok(())
}
