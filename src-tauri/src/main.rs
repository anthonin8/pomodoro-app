#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Récupère la fenêtre principale (nommée "main")
            if let Some(window) = app.get_webview_window("main") {
                // Enlève l'ombre pour éviter les bordures blanches sur fond transparent
                #[cfg(target_os = "windows")]
                {
                    let _ = window.set_shadow(false);
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}