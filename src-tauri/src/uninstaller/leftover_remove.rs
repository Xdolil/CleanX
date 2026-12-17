use super::*;

pub(crate) fn valid_leftover_registry_key(key: &str) -> bool {
    if key.contains('%') || key.contains('"') || key.contains('\n') || key.contains('\r') {
        return false;
    }
    let lower = key.to_lowercase();
    let root_ok = [
        "hkey_current_user\\software\\",
        "hkey_local_machine\\software\\",
        "hkcu\\software\\",
        "hklm\\software\\",
    ]
    .iter()
    .any(|root| lower.starts_with(root) && lower.len() > root.len() + 4);
    root_ok
}

pub(crate) fn registry_db() -> Result<rusqlite::Connection, String> {
    let db = rusqlite::Connection::open(cleaner::vault_root()?.join("state.db"))
        .map_err(|e| e.to_string())?;
    db.execute_batch("CREATE TABLE IF NOT EXISTS registry_backups (id TEXT PRIMARY KEY, reg_key TEXT NOT NULL, backup TEXT NOT NULL, created INTEGER NOT NULL)").map_err(|e| e.to_string())?;
    Ok(db)
}

pub(crate) fn remove_registry_key(key: &str) -> Result<(), String> {
    if !valid_leftover_registry_key(key) {
        return Err("Clé de registre non autorisée".into());
    }
    let root = cleaner::vault_root()?.join("vault").join("registry-backups");
    fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_nanos();
    let id = format!("r-{stamp}");
    let backup = root.join(format!("{id}.reg"));
    let backup_path = backup.to_string_lossy().into_owned();
    let out = reg_action(&["export", key, &backup_path, "/y"])?;
    if !out.status.success() || !backup.is_file() {
        let _ = fs::remove_file(&backup);
        return Err(format!(
            "Sauvegarde du registre impossible : {}",
            decode(&out.stderr).trim()
        ));
    }
    let db = registry_db()?;
    if let Err(e) = db.execute(
        "INSERT INTO registry_backups (id, reg_key, backup, created) VALUES (?1, ?2, ?3, strftime('%s','now'))",
        (&id, key, &backup_path),
    ) {
        let _ = fs::remove_file(&backup);
        return Err(e.to_string());
    }
    let out = reg_action(&["delete", key, "/f"])?;
    if !out.status.success() {
        let _ = db.execute("DELETE FROM registry_backups WHERE id=?1", [&id]);
        let _ = fs::remove_file(&backup);
        return Err(format!(
            "Suppression du registre impossible : {}",
            decode(&out.stderr).trim()
        ));
    }
    cleaner::log_action("remove_registry_leftover", key);
    Ok(())
}

pub fn remove_leftovers(key: &str, targets: &[String]) -> Result<RemoveResult, String> {
    if targets.is_empty() {
        return Err("Aucun élément sélectionné".into());
    }
    let all = leftovers(key)?;
    let mut removed_files = 0usize;
    let mut removed_registry = 0usize;
    let mut failed = Vec::new();
    let mut seen = HashSet::new();
    for target in targets {
        if !seen.insert(target) {
            continue;
        }
        let Some(item) = all.iter().find(|l| l.path == *target) else {
            failed.push(format!("{target} : élément introuvable ou modifié"));
            continue;
        };
        if !item.can_remove {
            failed.push(format!("{} : bloqué par Data Guardian", item.name));
            continue;
        }
        let result = if item.kind == "registry" {
            remove_registry_key(&item.path).map(|_| removed_registry += 1)
        } else {
            cleaner::quarantine_after_validation(&item.path).map(|_| removed_files += 1)
        };
        if let Err(e) = result {
            failed.push(format!("{} : {e}", item.name));
        }
    }
    Ok(RemoveResult {
        removed_files,
        removed_registry,
        failed,
    })
}
