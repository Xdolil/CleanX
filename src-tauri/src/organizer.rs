use crate::{guardian, scanner};
use serde::Serialize;
use std::{
    fs,
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MigrationPlan {
    pub source: String,
    pub destination: String,
    pub alerts: Vec<guardian::Alert>,
    pub can_migrate: bool,
}

fn destination(source: &Path, hub: &Path) -> Result<PathBuf, String> {
    let name = source.file_name().ok_or("Nom source invalide")?;
    let parent = source
        .parent()
        .and_then(Path::file_name)
        .ok_or("Parent source invalide")?;
    Ok(hub.join("Models").join(format!(
        "{}-{}",
        parent.to_string_lossy().trim_start_matches('.'),
        name.to_string_lossy()
    )))
}

pub fn plan(source: &str, hub: &str) -> Result<MigrationPlan, String> {
    let src = Path::new(source);
    if !scanner::allowed_path(src) || !scanner::matched(src) || !src.is_dir() {
        return Err("Source non autorisée ou absente".into());
    }
    let root = Path::new(hub);
    if !root.is_absolute() || root == src || root.starts_with(src) {
        return Err("Destination invalide".into());
    }
    if cfg!(windows)
        && [hub, source]
            .iter()
            .any(|p| p.chars().any(|c| "&|<>^%\"".contains(c)))
    {
        return Err("Caractères interdits dans un chemin".into());
    }
    if root.exists()
        && fs::canonicalize(root)
            .map_err(|e| e.to_string())?
            .starts_with(fs::canonicalize(src).map_err(|e| e.to_string())?)
    {
        return Err("Destination dans la source".into());
    }
    let dst = destination(src, root)?;
    let mut alerts = guardian::inspect(src);
    if scanner::active_for(src) {
        alerts.push(guardian::Alert {
            severity: "important",
            kind: "process",
            path: source.into(),
            message: "Processus actif : fermer l’application avant migration".into(),
        });
    }
    let can_migrate =
        alerts.is_empty() && !dst.exists() && !root.join("migration-journal.json").exists();
    Ok(MigrationPlan {
        source: source.into(),
        destination: dst.to_string_lossy().into_owned(),
        alerts,
        can_migrate,
    })
}

#[cfg(unix)]
fn link(from: &Path, to: &Path) -> std::io::Result<()> {
    std::os::unix::fs::symlink(to, from)
}
#[cfg(windows)]
fn link(from: &Path, to: &Path) -> std::io::Result<()> {
    let status = std::process::Command::new("cmd")
        .args(["/C", "mklink", "/J"])
        .arg(from)
        .arg(to)
        .status()?;
    if status.success() {
        Ok(())
    } else {
        Err(std::io::Error::other("mklink /J a échoué"))
    }
}

pub fn migrate(source: &str, hub: &str) -> Result<String, String> {
    let check = plan(source, hub)?;
    if !check.can_migrate {
        return Err("Migration bloquée par Data Guardian ou destination existante".into());
    }
    let src = Path::new(source);
    let dst = Path::new(&check.destination);
    fs::create_dir_all(dst.parent().ok_or("Destination invalide")?).map_err(|e| e.to_string())?;
    fs::rename(src, dst).map_err(|e| format!("Migration exige même volume : {e}"))?;
    if let Err(e) = link(src, dst) {
        let _ = fs::rename(dst, src);
        return Err(e.to_string());
    }
    let journal = Path::new(hub).join("migration-journal.json");
    let id = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_nanos()
        .to_string();
    let record = serde_json::json!({"id": id, "source": src, "destination": dst});
    if let Err(e) = fs::write(
        &journal,
        serde_json::to_vec_pretty(&record).map_err(|e| e.to_string())?,
    ) {
        #[cfg(windows)]
        {
            let _ = fs::remove_dir(src);
        }
        #[cfg(unix)]
        {
            let _ = fs::remove_file(src);
        }
        let _ = fs::rename(dst, src);
        return Err(e.to_string());
    }
    crate::cleaner::log_action("migrate", source);
    Ok(id)
}

pub fn rollback(hub: &str) -> Result<(), String> {
    let journal = Path::new(hub).join("migration-journal.json");
    let data: serde_json::Value =
        serde_json::from_slice(&fs::read(&journal).map_err(|e| e.to_string())?)
            .map_err(|e| e.to_string())?;
    let src = PathBuf::from(data["source"].as_str().ok_or("Journal invalide")?);
    let dst = PathBuf::from(data["destination"].as_str().ok_or("Journal invalide")?);
    if !dst.is_dir()
        || !dst.starts_with(Path::new(hub))
        || fs::canonicalize(&src).ok() != fs::canonicalize(&dst).ok()
    {
        return Err("État modifié : rollback manuel requis".into());
    }
    #[cfg(windows)]
    {
        fs::remove_dir(&src).map_err(|e| e.to_string())?;
    }
    #[cfg(unix)]
    {
        fs::remove_file(&src).map_err(|e| e.to_string())?;
    }
    fs::rename(&dst, &src).map_err(|e| e.to_string())?;
    fs::remove_file(journal).map_err(|e| e.to_string())?;
    crate::cleaner::log_action("rollback", &src.to_string_lossy());
    Ok(())
}
