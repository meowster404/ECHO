/// ECHO Desktop — Tauri application entry point.
///
/// Phase 3: session management, native file I/O and system tray will be added here.
/// For now this is the minimum viable shell that opens the webview.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .run(tauri::generate_context!())
        .expect("error while running ECHO desktop");
}
