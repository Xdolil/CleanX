use super::*;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CleanupPlan {
    pub path: String,
    pub alerts: Vec<Alert>,
    pub can_quarantine: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryItem {
    pub id: String,
    pub source: String,
    pub created: i64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ActionItem {
    pub action: String,
    pub path: String,
    pub created: i64,
}

#[derive(Serialize, serde::Deserialize)]
pub struct AuditItem {
    pub time: u64,
    pub action: String,
    pub status: String,
    pub detail: String,
}
