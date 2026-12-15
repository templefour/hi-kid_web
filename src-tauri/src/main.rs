// HiKid desktop app: a thin Tauri shell around the web app in ../dist.
// All lessons, voice clips and progress logic live in the web code. The only
// thing done here is keeping the progress in a file, so it is saved
// automatically and survives clearing the web storage:
//   ~/Library/Application Support/fun.hikid.app/progress.json
//   ~/Library/Application Support/fun.hikid.app/backups/progress-YYYY-MM-DD.json
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use std::io::ErrorKind;
use std::path::PathBuf;

use tauri::Manager;

/// Daily backups to keep.
const KEEP_BACKUPS: usize = 14;

fn data_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

/// The saved progress JSON, or None on first launch.
#[tauri::command]
fn load_progress(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let file = data_dir(&app)?.join("progress.json");
    match fs::read_to_string(&file) {
        Ok(text) => Ok(Some(text)),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

/// Save progress (called after every finished level, review, purchase…).
/// `day` is the local date YYYY-MM-DD, used to name the daily backup.
#[tauri::command]
fn save_progress(app: tauri::AppHandle, data: String, day: String) -> Result<(), String> {
    serde_json::from_str::<serde_json::Value>(&data).map_err(|e| e.to_string())?;
    let dir = data_dir(&app)?;

    // Write to a temporary file first so a crash never leaves half a file.
    let tmp = dir.join("progress.json.tmp");
    fs::write(&tmp, &data).map_err(|e| e.to_string())?;
    fs::rename(&tmp, dir.join("progress.json")).map_err(|e| e.to_string())?;

    let valid_day = day.len() == 10 && day.chars().all(|c| c.is_ascii_digit() || c == '-');
    if valid_day {
        let backups = dir.join("backups");
        fs::create_dir_all(&backups).map_err(|e| e.to_string())?;
        fs::write(backups.join(format!("progress-{day}.json")), &data)
            .map_err(|e| e.to_string())?;
        prune_backups(&backups);
    }
    Ok(())
}

/// Keep only the newest daily backups (names sort by date).
fn prune_backups(dir: &PathBuf) {
    let Ok(entries) = fs::read_dir(dir) else { return };
    let mut files: Vec<PathBuf> = entries
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| {
            p.file_name()
                .and_then(|n| n.to_str())
                .is_some_and(|n| n.starts_with("progress-") && n.ends_with(".json"))
        })
        .collect();
    files.sort();
    if files.len() > KEEP_BACKUPS {
        for old in &files[..files.len() - KEEP_BACKUPS] {
            let _ = fs::remove_file(old);
        }
    }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![load_progress, save_progress])
        .run(tauri::generate_context!())
        .expect("error while running HiKid");
}
