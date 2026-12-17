use super::*;

pub fn delete_model(path: &str, confirmation: &str) -> Result<(), String> {
    let p = Path::new(path);
    if !system::model_target(p) {
        return Err("Seul un fichier modèle reconnu peut être supprimé".into());
    }
    let name = p.file_name().ok_or("Nom invalide")?.to_string_lossy();
    if confirmation != format!("SUPPRIMER {name}") {
        return Err("Confirmation invalide".into());
    }
    if !plan(path)?.can_quarantine {
        return Err("Data Guardian bloque la suppression".into());
    }
    fs::remove_file(p).map_err(|e| e.to_string())?;
    log_action("delete_model", path);
    Ok(())
}

pub fn delete_ollama(path: &str, confirmation: &str) -> Result<(), String> {
    let name = system::ollama_target(Path::new(path)).ok_or("Manifeste Ollama non reconnu")?;
    if confirmation != format!("SUPPRIMER {name}") {
        return Err("Confirmation invalide".into());
    }
    if !guardian::inspect(Path::new(path)).is_empty() {
        return Err("Data Guardian bloque la suppression".into());
    }
    let output = std::process::Command::new("ollama")
        .env("OLLAMA_HOST", "127.0.0.1:11434")
        .arg("rm")
        .arg(&name)
        .output()
        .map_err(|e| format!("Ollama doit être installé et démarré manuellement : {e}"))?;
    if !output.status.success() {
        return Err(format!(
            "Ollama : {}",
            String::from_utf8_lossy(&output.stderr)
        ));
    }
    log_action("delete_ollama", &name);
    Ok(())
}

pub fn export(path: &str) -> Result<String, String> {
    let check = plan(path)?;
    if !check
        .alerts
        .iter()
        .any(|a| a.kind == "secret" || a.kind == "chat")
    {
        return Err("Aucun fichier exportable détecté".into());
    }
    let source = Path::new(path);
    let root = base()?.join("vault").join(format!(
        "backup-{}",
        SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|e| e.to_string())?
            .as_nanos()
    ));
    fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&root, fs::Permissions::from_mode(0o700)).map_err(|e| e.to_string())?;
    }
    let mut exported = Vec::new();
    for (i, item) in check
        .alerts
        .iter()
        .filter(|a| a.kind == "secret" || a.kind == "chat")
        .enumerate()
    {
        let file = Path::new(&item.path);
        if !file.is_file() || !file.starts_with(source) {
            continue;
        }
        let dest = root.join(format!(
            "{i}-{}",
            file.file_name().unwrap_or_default().to_string_lossy()
        ));
        fs::copy(file, &dest).map_err(|e| e.to_string())?;
        exported.push(serde_json::json!({"source": file, "copy": dest, "kind": item.kind, "sqlite": guardian::verify_sqlite(file)}));
    }
    fs::write(
        root.join("manifest.json"),
        serde_json::to_vec_pretty(&exported).map_err(|e| e.to_string())?,
    )
    .map_err(|e| e.to_string())?;
    fs::write(root.join("README.md"), "# Sauvegarde CleanX\n\nFichiers originaux copiés sans conversion. Voir manifest.json. Protéger ce dossier : il peut contenir des secrets.\n").map_err(|e| e.to_string())?;
    log_action("export_vault", path);
    Ok(root.to_string_lossy().into_owned())
}
