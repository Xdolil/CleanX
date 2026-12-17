use super::*;

#[tauri::command]
pub async fn scan() -> Result<Vec<scanner::Finding>, String> {
    tauri::async_runtime::spawn_blocking(scanner::scan)
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn detect() -> Result<Vec<scanner::Detection>, String> {
    tauri::async_runtime::spawn_blocking(scanner::detect)
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn cleanup_plan(path: String) -> Result<cleaner::CleanupPlan, String> {
    tauri::async_runtime::spawn_blocking(move || cleaner::plan(&path))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn quarantine(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || cleaner::quarantine(&path))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub fn restore(id: String) -> Result<(), String> {
    cleaner::restore(&id)
}
#[tauri::command]
pub async fn purge_quarantine(id: String, confirmation: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || cleaner::purge_quarantine(&id, &confirmation))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn export_vault(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || cleaner::export(&path))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn migration_plan(source: String, hub: String) -> Result<organizer::MigrationPlan, String> {
    tauri::async_runtime::spawn_blocking(move || organizer::plan(&source, &hub))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn migrate(source: String, hub: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || organizer::migrate(&source, &hub))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub fn rollback(hub: String) -> Result<(), String> {
    organizer::rollback(&hub)
}

#[tauri::command]
pub fn drives() -> Result<Vec<system::Drive>, String> {
    system::drives()
}
#[tauri::command]
pub async fn cleanup_candidates() -> Result<Vec<system::Candidate>, String> {
    tauri::async_runtime::spawn_blocking(system::cleanup_candidates)
        .await
        .map_err(|e| e.to_string())
}
#[tauri::command]
pub async fn residue_candidates() -> Result<Vec<system::Candidate>, String> {
    tauri::async_runtime::spawn_blocking(system::residue_candidates)
        .await
        .map_err(|e| e.to_string())
}
#[tauri::command]
pub async fn models() -> Result<Vec<system::Candidate>, String> {
    tauri::async_runtime::spawn_blocking(system::models)
        .await
        .map_err(|e| e.to_string())
}
#[tauri::command]
pub fn history() -> Result<Vec<cleaner::HistoryItem>, String> {
    cleaner::history()
}
#[tauri::command]
pub fn action_history() -> Result<Vec<cleaner::ActionItem>, String> {
    cleaner::action_history()
}
#[tauri::command]
pub async fn delete_model(path: String, confirmation: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || cleaner::delete_model(&path, &confirmation))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn delete_ollama(path: String, confirmation: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || cleaner::delete_ollama(&path, &confirmation))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn duplicates() -> Result<Vec<Vec<system::Candidate>>, String> {
    tauri::async_runtime::spawn_blocking(system::duplicates)
        .await
        .map_err(|e| format!("Duplicate scan failed: {e}"))
}
#[tauri::command]
pub fn audit_event(action: String, status: String, detail: String) -> Result<(), String> {
    cleaner::audit_event(&action, &status, &detail)
}
#[tauri::command]
pub fn audit_path() -> Result<String, String> {
    cleaner::audit_path()
}
#[tauri::command]
pub fn audit_history() -> Result<Vec<cleaner::AuditItem>, String> {
    cleaner::audit_history()
}
#[tauri::command]
pub async fn custom_path(path: String) -> Result<system::Candidate, String> {
    tauri::async_runtime::spawn_blocking(move || system::custom(&path))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub fn export_report(
    path: String,
    drives: Vec<system::Drive>,
    tools: Vec<scanner::Finding>,
    models: Vec<system::Candidate>,
    cleanup: Vec<system::Candidate>,
) -> Result<(), String> {
    system::report(&path, &drives, &tools, &models, &cleanup)
}
