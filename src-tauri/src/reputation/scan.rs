use super::*;

pub fn scan(keys: &[String], api_key: &str) -> Result<Vec<AppReputation>, String> {
    let apps = if keys.is_empty() {
        uninstaller::installed()?
    } else {
        keys.iter()
            .filter_map(|key| uninstaller::lookup(key))
            .collect()
    };
    let hashed: Vec<(String, Trust, String)> = apps
        .par_iter()
        .map(|app| {
            let trust = local_trust(app);
            let sha = uninstaller::primary_file(app)
                .as_deref()
                .and_then(hash_file)
                .unwrap_or_default();
            (app.key.clone(), trust, sha)
        })
        .collect();

    let key = api_key.trim();
    let mut cache = load_cache();
    let mut quota_hit = false;
    let mut cache_dirty = false;
    let mut items = Vec::with_capacity(hashed.len());
    for (id, trust, sha256) in hashed {
        let vt = if key.is_empty() {
            None
        } else if !valid_key(key) {
            Some(empty_vt("badKey", ""))
        } else if sha256.is_empty() {
            Some(empty_vt("noFile", ""))
        } else if let Some(hit) = cache.get(&sha256).filter(|r| fresh(r)) {
            Some(hit.clone())
        } else if quota_hit {
            Some(empty_vt("rateLimited", ""))
        } else {
            // shortcut: one request at a time and no waiting; the free VirusTotal
            // quota stops the scan and later scans resume from the cache
            let result = match curl_get(
                &format!("https://www.virustotal.com/api/v3/files/{}", sha256),
                key,
            ) {
                Ok((code, body)) => parse_vt(code, &body),
                Err(message) => empty_vt("error", &message),
            };
            if result.status == "rateLimited" {
                quota_hit = true;
            } else {
                cache.insert(sha256.clone(), result.clone());
                cache_dirty = true;
            }
            Some(result)
        };
        items.push(AppReputation {
            key: id,
            sha256,
            trust,
            vt,
        });
    }
    if cache_dirty {
        save_cache(&cache);
    }
    Ok(items)
}
