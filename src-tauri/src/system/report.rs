use super::*;

pub fn custom(path: &str) -> Result<Candidate, String> {
    let p = Path::new(path);
    if !crate::scanner::allowed_path(p) {
        return Err("Choisir un chemin existant dans votre dossier utilisateur".into());
    }
    Ok(Candidate {
        path: p.to_string_lossy().into_owned(),
        name: p
            .file_name()
            .unwrap_or_default()
            .to_string_lossy()
            .into_owned(),
        category: "personnalisé · lecture seule".into(),
        bytes: size(p),
    })
}

pub fn report(
    path: &str,
    drives: &[Drive],
    tools: &[crate::scanner::Finding],
    models: &[Candidate],
    cleanup: &[Candidate],
) -> Result<(), String> {
    let target = Path::new(path);
    let parent = target.parent().ok_or("Destination invalide")?;
    if target.extension().and_then(|e| e.to_str()) != Some("json")
        || !crate::scanner::allowed_path(parent)
        || target.exists()
    {
        return Err("Choisir un nouveau fichier .json dans votre dossier utilisateur".into());
    }
    let data =
        serde_json::json!({"drives": drives, "tools": tools, "models": models, "cleanup": cleanup});
    use std::io::Write;
    let mut file = fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(target)
        .map_err(|e| e.to_string())?;
    file.write_all(&serde_json::to_vec_pretty(&data).map_err(|e| e.to_string())?)
        .map_err(|e| e.to_string())
}
