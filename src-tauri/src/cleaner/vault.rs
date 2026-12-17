use super::*;

pub fn plan(path: &str) -> Result<CleanupPlan, String> {
    let p = Path::new(path);
    let is_model = system::model_target(p);
    let is_cleanup = system::cleanup_target(p);
    let is_residue = system::residue_target(p);
    let is_ollama = system::ollama_target(p).is_some();
    if !scanner::allowed_path(p)
        || !(scanner::matched(p) || is_model || is_cleanup || is_residue || is_ollama)
    {
        return Err("Chemin hors signatures ou non autorisé".into());
    }
    let mut alerts = guardian::inspect(p);
    if !is_ollama {
        let mut watched: Vec<PathBuf> = vec![p.to_path_buf()];
        if is_model || is_cleanup || is_residue {
            watched.extend(p.ancestors().skip(1).take(5).map(Path::to_path_buf));
        }
        if scanner::active_any(&watched) {
            alerts.push(Alert {
                severity: "important",
                kind: "process",
                path: path.into(),
                message: "Processus actif : fermer l’application avant action".into(),
            });
        }
    }
    if (is_cleanup || is_residue) && system::recent_cleanup(p) {
        alerts.push(Alert {
            severity: "important",
            kind: "recent",
            path: path.into(),
            message: "Fichier modifié depuis moins de 24 h : action bloquée".into(),
        });
    }
    let can_quarantine = alerts.is_empty() && !is_ollama;
    Ok(CleanupPlan {
        path: p.to_string_lossy().into_owned(),
        alerts,
        can_quarantine,
    })
}

pub fn quarantine(path: &str) -> Result<String, String> {
    let check = plan(path)?;
    if !check.can_quarantine {
        return Err("Alertes Data Guardian : export ou résolution nécessaire".into());
    }
    quarantine_after_validation(path)
}

/// Caller must have checked the path and Data Guardian alerts first.
pub(crate) fn quarantine_after_validation(path: &str) -> Result<String, String> {
    let source = fs::canonicalize(path).map_err(|e| e.to_string())?;
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_nanos();
    let root = base()?.join("quarantine");
    fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&root, fs::Permissions::from_mode(0o700)).map_err(|e| e.to_string())?;
    }
    let id = format!("q-{stamp}");
    let target = root.join(&id);
    fs::rename(&source, &target)
        .map_err(|e| format!("Quarantaine impossible (volume ou fichier actif) : {e}"))?;
    let db = rusqlite::Connection::open(base()?.join("state.db")).map_err(|e| e.to_string())?;
    db.execute_batch("CREATE TABLE IF NOT EXISTS quarantine (id TEXT PRIMARY KEY, source TEXT NOT NULL, target TEXT NOT NULL, created INTEGER NOT NULL)").map_err(|e| e.to_string())?;
    if let Err(e) = db.execute(
        "INSERT INTO quarantine VALUES (?1, ?2, ?3, strftime('%s','now'))",
        (
            &id,
            source.to_string_lossy().as_ref(),
            target.to_string_lossy().as_ref(),
        ),
    ) {
        let _ = fs::rename(&target, &source);
        return Err(e.to_string());
    }
    log_action("quarantine", &source.to_string_lossy());
    Ok(id)
}

pub fn restore(id: &str) -> Result<(), String> {
    if !valid_quarantine_id(id) {
        return Err("ID invalide".into());
    }
    let db = rusqlite::Connection::open(base()?.join("state.db")).map_err(|e| e.to_string())?;
    let (source, target): (String, String) = db
        .query_row(
            "SELECT source,target FROM quarantine WHERE id=?1",
            [id],
            |r| Ok((r.get(0)?, r.get(1)?)),
        )
        .map_err(|e| e.to_string())?;
    if Path::new(&source).exists() {
        return Err("Emplacement d'origine déjà occupé".into());
    }
    fs::rename(&target, &source).map_err(|e| e.to_string())?;
    db.execute("DELETE FROM quarantine WHERE id=?1", [id])
        .map_err(|e| e.to_string())?;
    log_action("restore", &source);
    Ok(())
}

pub(crate) fn valid_quarantine_id(id: &str) -> bool {
    id.starts_with("q-") && id.len() > 2 && id[2..].chars().all(|c| c.is_ascii_digit())
}

pub fn purge_quarantine(id: &str, confirmation: &str) -> Result<(), String> {
    if !valid_quarantine_id(id) || confirmation != format!("PURGE {id}") {
        return Err("Invalid purge confirmation".into());
    }
    let root = base()?.join("quarantine");
    let db = rusqlite::Connection::open(base()?.join("state.db")).map_err(|e| e.to_string())?;
    let (source, target): (String, String) = db
        .query_row(
            "SELECT source,target FROM quarantine WHERE id=?1",
            [id],
            |r| Ok((r.get(0)?, r.get(1)?)),
        )
        .map_err(|e| e.to_string())?;
    let item = root.join(id);
    if Path::new(&target) != item {
        return Err("Quarantine path mismatch".into());
    }
    let meta = fs::symlink_metadata(&item).map_err(|e| e.to_string())?;
    if meta.file_type().is_symlink()
        || walkdir::WalkDir::new(&item)
            .follow_links(false)
            .into_iter()
            .filter_map(Result::ok)
            .any(|entry| entry.path_is_symlink())
    {
        return Err("Links in quarantine: purge blocked".into());
    }
    if meta.is_dir() {
        fs::remove_dir_all(&item)
    } else {
        fs::remove_file(&item)
    }
    .map_err(|e| e.to_string())?;
    db.execute("DELETE FROM quarantine WHERE id=?1", [id])
        .map_err(|e| e.to_string())?;
    log_action("purge_quarantine", &source);
    Ok(())
}

pub fn history() -> Result<Vec<HistoryItem>, String> {
    let db = rusqlite::Connection::open(base()?.join("state.db")).map_err(|e| e.to_string())?;
    db.execute_batch("CREATE TABLE IF NOT EXISTS quarantine (id TEXT PRIMARY KEY, source TEXT NOT NULL, target TEXT NOT NULL, created INTEGER NOT NULL)").map_err(|e| e.to_string())?;
    let mut query = db
        .prepare("SELECT id,source,created FROM quarantine ORDER BY created DESC")
        .map_err(|e| e.to_string())?;
    let rows = query
        .query_map([], |r| {
            Ok(HistoryItem {
                id: r.get(0)?,
                source: r.get(1)?,
                created: r.get(2)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}
