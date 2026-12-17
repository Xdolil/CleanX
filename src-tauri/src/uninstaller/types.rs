use super::*;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Software {
    pub key: String,
    pub name: String,
    pub publisher: String,
    pub version: String,
    pub install_location: String,
    pub uninstall_string: String,
    pub quiet_uninstall_string: String,
    pub estimated_bytes: u64,
    pub install_date: String,
    pub display_icon: String,
    pub system_wide: bool,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Leftover {
    pub kind: String,
    pub path: String,
    pub name: String,
    pub bytes: u64,
    pub alerts: Vec<Alert>,
    pub can_remove: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RemoveResult {
    pub removed_files: usize,
    pub removed_registry: usize,
    pub failed: Vec<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RegistryBackup {
    pub id: String,
    pub key: String,
    pub created: i64,
}

#[derive(Default)]
pub(crate) struct RegBlock {
    pub(crate) key: String,
    pub(crate) values: HashMap<String, String>,
}
