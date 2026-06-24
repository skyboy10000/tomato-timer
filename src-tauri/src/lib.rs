use tauri::{Emitter, Manager};

#[tauri::command]
fn toggle_always_on_top(window: tauri::WebviewWindow) -> bool {
    let is_on_top = window.is_always_on_top().unwrap_or(false);
    let new_value = !is_on_top;
    let _ = window.set_always_on_top(new_value);
    new_value
}

#[tauri::command]
fn show_alert(app: tauri::AppHandle, minutes: u32) -> Result<(), String> {
    // 通过事件传递分钟数给 alert 窗口
    let _ = app.emit_to("alert", "set-minutes", minutes);
    if let Some(window) = app.get_webview_window("alert") {
        window.show().map_err(|e| e.to_string())?;
        window.set_focus().map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("alert window not found".to_string())
    }
}

#[tauri::command]
fn hide_alert(app: tauri::AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("alert") {
        window.hide().map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("alert window not found".to_string())
    }
}

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let _ = app.get_webview_window("main");
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            toggle_always_on_top,
            show_alert,
            hide_alert
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
