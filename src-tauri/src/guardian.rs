use regex::Regex;
use serde::Serialize;
use std::{fs, io::Read, path::Path, process::Command, sync::OnceLock};
use walkdir::WalkDir;

fn secret_regex() -> &'static Regex {
    static SECRET: OnceLock<Regex> = OnceLock::new();
    SECRET.get_or_init(|| {
        Regex::new(r#"(?i)(sk-ant-[a-z0-9_-]{12,}|sk-[a-z0-9_-]{20,}|hf_[a-z0-9]{20,}|(?:api[_-]?key|token|password)\s*[:=]\s*['"]?[^\s'"]{8,})"#).unwrap()
    })
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Alert {
    pub severity: &'static str,
    pub kind: &'static str,
    pub path: String,
    pub message: String,
}

fn alert(severity: &'static str, kind: &'static str, path: &Path, message: &str) -> Alert {
    Alert {
        severity,
        kind,
        path: path.to_string_lossy().into_owned(),
        message: message.into(),
    }
}

pub fn inspect(path: &Path) -> Vec<Alert> {
    inspect_sized(path).1
}

/// Alerts plus the total size of the regular files walked, so a caller that
/// needs both does not walk the path twice.
pub fn inspect_sized(path: &Path) -> (u64, Vec<Alert>) {
    let secret = secret_regex();
    let mut bytes = 0u64;
    let mut alerts = Vec::new();
    for entry in WalkDir::new(path).follow_links(false).into_iter() {
        let Ok(entry) = entry else {
            alerts.push(alert(
                "critical",
                "scan",
                path,
                "Lecture incomplète : action bloquée",
            ));
            continue;
        };
        if entry.path_is_symlink() {
            alerts.push(alert(
                "critical",
                "link",
                entry.path(),
                "Lien symbolique : action bloquée",
            ));
            continue;
        }
        let p = entry.path();
        let name = entry.file_name().to_string_lossy().to_lowercase();
        if name == ".git" && entry.file_type().is_dir() {
            let status = Command::new("git")
                .args([
                    "-C",
                    &p.parent().unwrap_or(path).to_string_lossy(),
                    "status",
                    "--porcelain",
                ])
                .output();
            if status
                .as_ref()
                .map_or(true, |o| !o.status.success() || !o.stdout.is_empty())
            {
                alerts.push(alert(
                    "critical",
                    "project",
                    p,
                    "Projet Git modifié ou état inconnu",
                ));
            } else {
                alerts.push(alert(
                    "important",
                    "project",
                    p,
                    "Projet Git détecté ; vérifier commits non poussés",
                ));
            }
            continue;
        }
        if !entry.file_type().is_file() {
            continue;
        }
        let sensitive = name == ".env"
            || name.starts_with(".env.")
            || name == "credentials.json"
            || name.contains("secret")
            || name.contains("token");
        let chat = name.ends_with(".db")
            || name.ends_with(".sqlite")
            || name.ends_with(".sqlite3")
            || name.ends_with(".jsonl")
            || name.contains("chat") && name.ends_with(".json");
        if sensitive {
            alerts.push(alert(
                "critical",
                "secret",
                p,
                "Fichier sensible : export coffre nécessaire",
            ));
        }
        if chat {
            alerts.push(alert(
                "important",
                "chat",
                p,
                "Historique potentiel : exporter avant action",
            ));
        }
        if let Ok(meta) = entry.metadata() {
            bytes = bytes.saturating_add(meta.len());
            if meta.len() <= 1024 * 1024
                && (name.ends_with(".json")
                    || name.ends_with(".yaml")
                    || name.ends_with(".yml")
                    || name.ends_with(".toml")
                    || name.ends_with(".conf"))
            {
                if let Ok(mut file) = fs::File::open(p) {
                    let mut data = String::new();
                    if file.read_to_string(&mut data).is_ok() && secret.is_match(&data) {
                        alerts.push(alert(
                            "critical",
                            "secret",
                            p,
                            "Secret possible dans configuration",
                        ));
                    }
                }
            }
        } else {
            alerts.push(alert("critical", "scan", p, "Métadonnées illisibles"));
        }
    }
    (bytes, alerts)
}

pub fn verify_sqlite(path: &Path) -> bool {
    rusqlite::Connection::open_with_flags(path, rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY)
        .and_then(|c| {
            c.query_row("SELECT count(*) FROM sqlite_master", [], |row| {
                row.get::<_, i64>(0)
            })
        })
        .is_ok()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn guardian_flags_secret_file() {
        let root = std::env::temp_dir().join(format!("cleanx-test-{}", std::process::id()));
        fs::create_dir_all(&root).unwrap();
        fs::write(root.join(".env"), "TOKEN=sk-ant-12345678901234567890").unwrap();
        let (bytes, alerts) = inspect_sized(&root);
        assert!(bytes >= 29, "the walked size includes the .env file");
        assert!(alerts
            .iter()
            .any(|a| a.kind == "secret" && a.severity == "critical"));
        fs::remove_dir_all(root).unwrap();
    }
}
