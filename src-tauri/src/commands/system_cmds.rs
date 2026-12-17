use super::*;
use tauri::Manager;

#[tauri::command]
pub async fn installed_apps() -> Result<Vec<uninstaller::Software>, String> {
    tauri::async_runtime::spawn_blocking(uninstaller::installed)
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn app_icons(
    keys: Vec<String>,
) -> Result<std::collections::HashMap<String, String>, String> {
    tauri::async_runtime::spawn_blocking(move || uninstaller::app_icons(&keys))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn reputation_scan(
    keys: Vec<String>,
    api_key: Option<String>,
) -> Result<Vec<reputation::AppReputation>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        reputation::scan(&keys, api_key.as_deref().unwrap_or(""))
    })
    .await
    .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn uninstall_leftovers(key: String) -> Result<Vec<uninstaller::Leftover>, String> {
    tauri::async_runtime::spawn_blocking(move || uninstaller::leftovers(&key))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn run_uninstaller(key: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || uninstaller::run_uninstaller(&key))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn create_restore_point(name: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || uninstaller::create_restore_point(&name))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn remove_leftovers(
    key: String,
    targets: Vec<String>,
) -> Result<uninstaller::RemoveResult, String> {
    tauri::async_runtime::spawn_blocking(move || uninstaller::remove_leftovers(&key, &targets))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub fn registry_backups() -> Result<Vec<uninstaller::RegistryBackup>, String> {
    uninstaller::registry_backups()
}
#[tauri::command]
pub async fn restore_registry_backup(id: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || uninstaller::restore_registry_backup(&id))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn windows_updates() -> Result<Vec<uninstaller::WindowsUpdate>, String> {
    tauri::async_runtime::spawn_blocking(uninstaller::windows_updates)
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn uninstall_update(id: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || uninstaller::uninstall_update(&id))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn pc_specs() -> Result<system::PcSpecs, String> {
    tauri::async_runtime::spawn_blocking(system::pc_specs)
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub async fn full_scan() -> Result<system::FullScan, String> {
    tauri::async_runtime::spawn_blocking(system::full_scan)
        .await
        .map_err(|e| e.to_string())
}
#[tauri::command]
pub fn ram_status() -> Result<system::RamStatus, String> {
    system::ram_status()
}
#[tauri::command]
pub async fn free_ram() -> Result<system::RamStatus, String> {
    tauri::async_runtime::spawn_blocking(system::free_ram)
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
pub fn app_cache_info(app: tauri::AppHandle) -> Result<cleaner::CacheInfo, String> {
    let dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    Ok(cleaner::cache_info(&dir))
}
#[tauri::command]
pub async fn clear_app_cache(app: tauri::AppHandle) -> Result<cleaner::CacheClear, String> {
    let dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    tauri::async_runtime::spawn_blocking(move || cleaner::clear_cache(&dir))
        .await
        .map_err(|e| e.to_string())
}
#[tauri::command]
pub fn open_storage_settings() -> Result<(), String> {
    if !cfg!(windows) {
        return Err("Disponible sur Windows uniquement".into());
    }
    std::process::Command::new("explorer.exe")
        .arg("ms-settings:storage")
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}
