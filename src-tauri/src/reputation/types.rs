use super::*;

const KNOWN_PUBLISHERS: &[&str] = &[
    "microsoft", "google", "mozilla", "apple", "adobe", "nvidia", "advanced micro devices",
    "realtek", "valve", "jetbrains", "python software", "oracle", "vmware", "igor pavlov",
    "7-zip", "notepad++", "videolan", "docker", "node.js", "openjs", "postgresql", "mysql",
    "anysphere", "canonical", "red hat", "logitech", "spotify", "zoom video", "dropbox",
    "slack", "discord", "obsidian", "bandisoft", "github",
];

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Trust {
    pub label: String,
    pub score: u8,
    pub reasons: Vec<String>,
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VtResult {
    pub status: String,
    pub malicious: u32,
    pub suspicious: u32,
    pub undetected: u32,
    pub harmless: u32,
    pub total: u32,
    pub checked: i64,
    pub message: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppReputation {
    pub key: String,
    pub sha256: String,
    pub trust: Trust,
    pub vt: Option<VtResult>,
}

pub(crate) fn empty_vt(status: &str, message: &str) -> VtResult {
    VtResult {
        status: status.into(),
        malicious: 0,
        suspicious: 0,
        undetected: 0,
        harmless: 0,
        total: 0,
        checked: now(),
        message: message.into(),
    }
}

pub(crate) fn now() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

pub fn local_trust(app: &uninstaller::Software) -> Trust {
    let publisher = app.publisher.trim().to_lowercase();
    let location = app.install_location.trim().trim_matches('"').to_lowercase();
    let mut score: i32 = 20;
    let mut reasons: Vec<String> = Vec::new();
    if !publisher.is_empty() {
        score += 15;
        reasons.push("publisher".into());
    }
    if KNOWN_PUBLISHERS.iter().any(|name| publisher.contains(name)) {
        score += 30;
        reasons.push("knownPublisher".into());
    }
    if location.contains("\\program files") || location.contains(":\\windows") {
        score += 15;
        reasons.push("programFiles".into());
    } else if location.contains("\\appdata\\") {
        reasons.push("userFolder".into());
    } else if location.is_empty() {
        score -= 10;
        reasons.push("noLocation".into());
    }
    if location.contains("\\temp\\") || location.contains("\\downloads\\") {
        score -= 35;
        reasons.push("tempPath".into());
    }
    if !location.is_empty() && Path::new(app.install_location.trim().trim_matches('"')).is_dir() {
        score += 5;
        reasons.push("installed".into());
    }
    if !app.uninstall_string.trim().is_empty() || !app.quiet_uninstall_string.trim().is_empty() {
        score += 10;
        reasons.push("uninstaller".into());
    } else {
        score -= 15;
        reasons.push("noUninstaller".into());
    }
    let score = score.clamp(0, 100) as u8;
    let label = if score >= 70 {
        "verified"
    } else if score >= 45 {
        "unknown"
    } else {
        "suspicious"
    };
    Trust {
        label: label.into(),
        score,
        reasons,
    }
}
