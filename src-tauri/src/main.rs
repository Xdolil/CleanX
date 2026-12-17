mod cleaner;
mod commands;
mod guardian;
mod organizer;
mod reputation;
mod scanner;
mod system;
mod uninstaller;

use commands::inventory::*;
use commands::system_cmds::*;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            scan,
            detect,
            cleanup_plan,
            quarantine,
            restore,
            purge_quarantine,
            export_vault,
            migration_plan,
            migrate,
            rollback,
            drives,
            cleanup_candidates,
            residue_candidates,
            models,
            history,
            action_history,
            delete_model,
            delete_ollama,
            duplicates,
            audit_event,
            audit_path,
            audit_history,
            custom_path,
            export_report,
            installed_apps,
            app_icons,
            reputation_scan,
            uninstall_leftovers,
            run_uninstaller,
            create_restore_point,
            remove_leftovers,
            registry_backups,
            restore_registry_backup,
            windows_updates,
            uninstall_update,
            pc_specs,
            full_scan,
            ram_status,
            free_ram,
            app_cache_info,
            clear_app_cache,
            open_storage_settings
        ])
        .run(tauri::generate_context!())
        .expect("CleanX failed to start");
}
