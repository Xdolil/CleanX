use super::*;

pub(crate) fn hash_file(path: &Path) -> Option<String> {
    let mut file = fs::File::open(path).ok()?;
    if file.metadata().ok()?.len() > 512 * 1024 * 1024 {
        return None;
    }
    let mut hasher = Sha256::new();
    let mut buffer = [0u8; 64 * 1024];
    loop {
        let read = file.read(&mut buffer).ok()?;
        if read == 0 {
            break;
        }
        hasher.update(&buffer[..read]);
    }
    Some(hasher.finalize().iter().map(|b| format!("{:02x}", b)).collect())
}

pub(crate) fn valid_key(key: &str) -> bool {
    key.len() >= 20
        && key
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
}

pub(crate) fn cache_path() -> Option<PathBuf> {
    cleaner::vault_root()
        .ok()
        .map(|dir| dir.join("reputation-cache.json"))
}

pub(crate) fn load_cache() -> HashMap<String, VtResult> {
    cache_path()
        .and_then(|path| fs::read_to_string(path).ok())
        .and_then(|text| serde_json::from_str(&text).ok())
        .unwrap_or_default()
}

pub(crate) fn save_cache(cache: &HashMap<String, VtResult>) {
    if let Some(path) = cache_path() {
        if let Ok(text) = serde_json::to_string(cache) {
            let _ = fs::write(path, text);
        }
    }
}

pub(crate) fn fresh(result: &VtResult) -> bool {
    now() - result.checked < 24 * 3600
}

pub(crate) fn parse_vt(code: u16, body: &str) -> VtResult {
    let mut result = empty_vt("error", &format!("HTTP {code}"));
    let Ok(json) = serde_json::from_str::<Value>(body) else {
        return result;
    };
    if let Some(stats) = json.pointer("/data/attributes/last_analysis_stats") {
        let count = |name: &str| stats.get(name).and_then(Value::as_u64).unwrap_or(0) as u32;
        result.malicious = count("malicious");
        result.suspicious = count("suspicious");
        result.undetected = count("undetected");
        result.harmless = count("harmless");
        result.total = result.malicious + result.suspicious + result.undetected + result.harmless;
        result.status = if result.malicious + result.suspicious > 0 {
            "detected".into()
        } else {
            "clean".into()
        };
        result.message.clear();
        return result;
    }
    let error = json.pointer("/error/code").and_then(Value::as_str).unwrap_or("");
    result.status = match error {
        "NotFoundError" => "unknown",
        "QuotaExceededError" | "TooManyRequestsError" => "rateLimited",
        "WrongCredentialsError" | "ForbiddenError" | "UnauthorizedError" => "badKey",
        _ if code == 429 => "rateLimited",
        _ if code == 401 || code == 403 => "badKey",
        _ => "error",
    }
    .into();
    result.message = json
        .pointer("/error/message")
        .and_then(Value::as_str)
        .unwrap_or("")
        .chars()
        .take(200)
        .collect();
    result
}

// The API key is fed to curl on stdin so it never shows up in the process list.
pub(crate) fn curl_get(url: &str, api_key: &str) -> Result<(u16, String), String> {
    let mut child = Command::new("curl")
        .args([
            "-s",
            "-S",
            "--max-time",
            "20",
            "-K",
            "-",
            "-w",
            "\n%{http_code}",
            url,
        ])
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| format!("curl: {e}"))?;
    if let Some(mut stdin) = child.stdin.take() {
        let _ = stdin.write_all(format!("header = \"x-apikey: {}\"\n", api_key).as_bytes());
    }
    let output = child.wait_with_output().map_err(|e| e.to_string())?;
    let text = String::from_utf8_lossy(&output.stdout).into_owned();
    let (body, code) = match text.trim_end().rsplit_once('\n') {
        Some((body, code)) => (body.to_string(), code.trim().parse::<u16>().unwrap_or(0)),
        None => (text, 0),
    };
    if code == 0 && !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(stderr.trim().chars().take(200).collect());
    }
    Ok((code, body))
}
