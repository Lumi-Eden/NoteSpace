use std::{fs, path::PathBuf};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use tauri::{AppHandle, Manager};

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
    Position { x: 5, y: 5 }
}

fn default_size() -> Size {
    Size { width: 15, height: 10 }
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            handle_note_remove, handle_note_add, handle_note_save, load_notes
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

