use std::{fs, path::PathBuf};
use serde::{Deserialize, Serialize};
use tauri::menu::MenuBuilder;
use uuid::Uuid;
use tauri::{AppHandle, Emitter, Manager};
use tauri::{
    menu::{MenuItem},
    tray::TrayIconBuilder,
};

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
struct Position {
    x: i32,
    y: i32
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
struct Size {
    width: i32,
    height: i32
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
struct Note {
    id: String,
    note_content: String,
    color: String,
    position: Position,
    size: Size
}

fn default_pos() -> Position {
    Position { x: 45, y: 45 }
}

fn default_size() -> Size {
    Size { width: 285, height:200 }
}

// Gets or sets up notes.json inside local appdata
fn get_notes_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    let file_path = dir.join("notes.json"); 
    
    if !file_path.exists() {
        std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
        std::fs::write(&file_path, "[]").map_err(|e| e.to_string())?;
    }
    Ok(file_path)
}

#[tauri::command]
fn load_notes(app: AppHandle) -> Result<Vec<Note>, String> {
    let notes_path = get_notes_path(&app)?;
    let text = fs::read_to_string(&notes_path).unwrap_or_else(|_| String::from("[]"));
    let notes: Vec<Note> = serde_json::from_str(&text).map_err(|e| e.to_string())?;
    Ok(notes)
}

#[tauri::command]
fn handle_note_remove(app: AppHandle, id_to_delete: String) -> Result<Vec<Note>, String> {
    let notes_path = get_notes_path(&app)?;

    // Read the file or start with []
    let text: String = match fs::read_to_string(&notes_path) {
        Ok(contents) => contents,
        Err(_) => String::from("[]"),
    };

    // Create vector from str of json holding current notes
    let mut notes: Vec<Note> = serde_json::from_str(&text).map_err(|e| e.to_string())?;
    println!("Holding notes vec: {:?}", notes);

    notes.retain(|note| note.id != id_to_delete);

    let new_note: String = serde_json::to_string_pretty(&notes).map_err(|e| e.to_string())?;
    fs::write(&notes_path, new_note).map_err(|e| e.to_string())?;
    Ok(notes)
}

#[tauri::command]
fn handle_note_add(app: AppHandle) -> Result<Vec<Note>, String> {
    let notes_path = get_notes_path(&app)?;

    // Read the file or start with []
    let text: String = match fs::read_to_string(&notes_path) {
        Ok(contents) => contents,
        Err(_) => String::from("[]"),
    };

    let new_note = Note {
        id: Uuid::new_v4().to_string(),
        note_content: String::from(""),
        color: String::from("yellow"),
        position: default_pos(),
        size: default_size()
    };

    // Create vector from str of json
    let mut notes: Vec<Note> = serde_json::from_str(&text).map_err(|e| e.to_string())?;
    println!("Holding notes vec: {:?}", notes);
    notes.push(new_note);
    println!("Holding notes vec: {:?}", notes);

    let new_note_text: String = serde_json::to_string_pretty(&notes).map_err(|e| e.to_string())?;
    fs::write(&notes_path, new_note_text).map_err(|e| e.to_string())?;
    Ok(notes)
}

#[tauri::command]
fn handle_note_save(app: AppHandle, note_arr: Vec<Note>) -> Result<Vec<Note>, String> {
    let notes_path = get_notes_path(&app)?;

    let new_note_text: String = serde_json::to_string_pretty(&note_arr).map_err(|e| e.to_string())?;
    fs::write(&notes_path, new_note_text).map_err(|e| e.to_string())?;
    Ok(note_arr)
}

// Setup for fullscreen toggle
pub fn toggle_fullscreen(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main")
        && win.is_visible().unwrap_or(false) { // <- IMPORTANT - only when window visible
            let fs = win.is_fullscreen().unwrap_or(false);
            win.set_fullscreen(!fs).ok();
        }
}

pub fn toggle_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        if win.is_visible().unwrap_or(false) {
            let _ = win.hide();
        } else {
            let _ = win.show();
            let _ = win.set_focus();
        }
    }
}

pub fn toggle_settings(app: &AppHandle, is_settings_open: bool) {
    // .emit() can be used for sending data over to the frontend
    app.emit("toggle-settings", is_settings_open).unwrap(); // Sets state to payload, currently always to true
}

// Setup for tray menu - handler for each option
pub fn handle_menu(app: &AppHandle, id: &str) {
    match id {
        "fullscreen" => toggle_fullscreen(app),
        "show_hide" => toggle_window(app),
        "settings" => toggle_settings(app, true), // Here the content of the payload is set
        "quit" => app.exit(0),
        _ => {}
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {

    #[allow(unused_mut)]
        let mut builder = tauri::Builder::default();

        #[cfg(desktop)]
        {
            use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut, ShortcutState};

            let fullscreen_sc = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyF);
            let show_hide_sc = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyN);

            builder = builder.plugin(
                tauri_plugin_global_shortcut::Builder::new()
                    .with_shortcuts(["ctrl+alt+f", "ctrl+alt+n"])
                    .expect("failed to register global shortcuts")
                    .with_handler(move |app, shortcut, event| {
                        if event.state() != ShortcutState::Pressed {
                            return;
                        }
                        if shortcut == &fullscreen_sc {
                            toggle_fullscreen(app);
                        } else if shortcut == &show_hide_sc {
                            toggle_window(app);
                        }
                    })
                    .build(),
            );
        }

        builder
            .setup(|app| {
                // Keep tray setup here
                let menu = MenuBuilder::new(app)
                    .item(&MenuItem::with_id(app, "fullscreen", "Fullscreen mode", true, None::<&str>)?)
                    .item(&MenuItem::with_id(app, "show_hide", "Show/hide", true, None::<&str>)?)
                    .item(&MenuItem::with_id(app, "settings", "Settings", true, None::<&str>)?)
                    .item(&MenuItem::with_id(app, "quit", "Quit", true, Some("CmdOrCtrl+Q"))?)
                    .build()?;
                let _tray = TrayIconBuilder::new()
                    .icon(tauri::include_image!("icons/icon.png")) // app.default_window_icon().unwrap().clone() for fallback
                    .menu(&menu)
                    .on_menu_event(|app, event| handle_menu(app, event.id().as_ref()))
                    .build(app)?;
                Ok(())
            })
            .plugin(tauri_plugin_opener::init())
            .invoke_handler(tauri::generate_handler![
                handle_note_remove, handle_note_add, handle_note_save, load_notes
            ])
            .run(tauri::generate_context!())
            .expect("error while running tauri application");
}

