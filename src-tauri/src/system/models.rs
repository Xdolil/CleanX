use super::*;

pub(crate) fn model_roots() -> Vec<PathBuf> {
    let Some(home) = dirs::home_dir() else {
        return Vec::new();
    };
    vec![
        home.join(".ollama/models"),
        home.join(".lmstudio/models"),
        home.join(".cache/huggingface"),
        home.join(".magnitude/models"),
        home.join(".strata"),
        home.join("Documents/Strata"),
        home.join("Documents/Strata/Models"),
    ]
}

pub(crate) fn model_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .is_some_and(|e| ["gguf", "safetensors", "onnx"].contains(&e.to_lowercase().as_str()))
}

pub fn model_target(path: &Path) -> bool {
    if !path.is_file() || !model_extension(path) {
        return false;
    }
    let Ok(target) = fs::canonicalize(path) else {
        return false;
    };
    model_roots()
        .into_iter()
        .filter_map(|root| fs::canonicalize(root).ok())
        .any(|root| target.starts_with(root) && !path.is_symlink())
}

pub fn models() -> Vec<Candidate> {
    let mut result = Vec::new();
    for root in model_roots() {
        if !root.is_dir() {
            continue;
        }
        for entry in WalkDir::new(root)
            .follow_links(false)
            .into_iter()
            .filter_map(Result::ok)
        {
            let p = entry.path();
            // WalkDir does not follow links, so a file reached here is already inside root.
            if !entry.file_type().is_file() || !model_extension(p) {
                continue;
            }
            let bytes = entry.metadata().map_or(0, |m| m.len());
            result.push(Candidate {
                path: p.to_string_lossy().into_owned(),
                name: entry.file_name().to_string_lossy().into_owned(),
                category: "model".into(),
                bytes,
            });
        }
    }
    if let Some(home) = dirs::home_dir() {
        let root = home.join(".ollama/models");
        for entry in WalkDir::new(root.join("manifests"))
            .follow_links(false)
            .min_depth(4)
            .max_depth(4)
            .into_iter()
            .filter_map(Result::ok)
        {
            let path = entry.path();
            if !entry.file_type().is_file() {
                continue;
            }
            let Some(name) = ollama_name(path) else {
                continue;
            };
            let bytes = fs::read(path)
                .ok()
                .and_then(|data| serde_json::from_slice::<serde_json::Value>(&data).ok())
                .and_then(|value| value["layers"].as_array().cloned())
                .map(|layers| {
                    layers
                        .iter()
                        .filter_map(|layer| layer["digest"].as_str())
                        .filter_map(|digest| {
                            fs::metadata(root.join("blobs").join(digest.replace(':', "-"))).ok()
                        })
                        .fold(0u64, |sum, meta| sum.saturating_add(meta.len()))
                })
                .unwrap_or(0);
            result.push(Candidate {
                path: path.to_string_lossy().into_owned(),
                name,
                category: "ollama model".into(),
                bytes,
            });
        }
    }
    result.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    result
}

pub(crate) fn ollama_name(path: &Path) -> Option<String> {
    let root = dirs::home_dir()?.join(".ollama/models/manifests");
    let relative = path.strip_prefix(root).ok()?;
    let parts: Vec<_> = relative
        .components()
        .map(|p| p.as_os_str().to_string_lossy().into_owned())
        .collect();
    if parts.len() != 4 || parts[0] != "registry.ollama.ai" {
        return None;
    }
    Some(format!(
        "{}:{}",
        if parts[1] == "library" {
            parts[2].clone()
        } else {
            format!("{}/{}", parts[1], parts[2])
        },
        parts[3]
    ))
}

pub fn ollama_target(path: &Path) -> Option<String> {
    if !path.is_file() || path.is_symlink() {
        return None;
    }
    let root = dirs::home_dir()?.join(".ollama/models/manifests");
    let canonical = fs::canonicalize(path).ok()?;
    if !canonical.starts_with(fs::canonicalize(root).ok()?) {
        return None;
    }
    ollama_name(path)
}

pub fn duplicates() -> Vec<Vec<Candidate>> {
    duplicate_groups(
        models()
            .into_iter()
            .filter(|m| m.category == "model")
            .collect(),
    )
}

pub(crate) fn duplicate_groups(candidates: Vec<Candidate>) -> Vec<Vec<Candidate>> {
    let mut by_size: HashMap<u64, Vec<Candidate>> = HashMap::new();
    for model in candidates {
        by_size.entry(model.bytes).or_default().push(model);
    }
    let mut by_hash: HashMap<String, Vec<Candidate>> = HashMap::new();
    for group in by_size.into_values().filter(|g| g.len() > 1) {
        for model in group {
            let Ok(mut file) = fs::File::open(&model.path) else {
                continue;
            };
            let mut hash = Sha256::new();
            let mut buffer = [0u8; 1024 * 1024];
            let mut ok = true;
            loop {
                match file.read(&mut buffer) {
                    Ok(0) => break,
                    Ok(n) => hash.update(&buffer[..n]),
                    Err(_) => {
                        ok = false;
                        break;
                    }
                }
            }
            if ok {
                by_hash
                    .entry(format!("{:x}", hash.finalize()))
                    .or_default()
                    .push(model);
            }
        }
    }
    by_hash.into_values().filter(|g| g.len() > 1).collect()
}
