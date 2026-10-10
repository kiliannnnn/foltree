//! Filesystem access for the workbench. Scanning and building logic lives in
//! the shared TypeScript core; these commands only list, stat and write, with
//! every path given as a root plus a `/`-separated relative path.

use serde::Serialize;
use std::fs;
use std::io::ErrorKind;
use std::path::PathBuf;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Entry {
    name: String,
    is_dir: bool,
    size: Option<u64>,
    /// Real path of a directory, so symlink loops can be detected.
    key: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Stat {
    is_dir: bool,
    size: u64,
}

fn resolve(root: &str, path: &str) -> PathBuf {
    let mut full = PathBuf::from(root);
    for part in path.split('/').filter(|part| !part.is_empty()) {
        full.push(part);
    }
    full
}

fn friendly(error: std::io::Error) -> String {
    match error.kind() {
        ErrorKind::PermissionDenied => "Permission denied".into(),
        ErrorKind::NotFound => "No such file or directory".into(),
        _ => error.to_string(),
    }
}

fn display(path: PathBuf) -> String {
    path.to_string_lossy().into_owned()
}

#[tauri::command]
async fn list_dir(root: String, path: String, sizes: bool, follow_symlinks: bool) -> Result<Vec<Entry>, String> {
    let dir = resolve(&root, &path);
    let mut entries = Vec::new();
    for item in fs::read_dir(&dir).map_err(friendly)?.flatten() {
        let Ok(file_type) = item.file_type() else { continue };
        let full = item.path();
        let mut is_dir = file_type.is_dir();
        if !is_dir && follow_symlinks && file_type.is_symlink() {
            is_dir = fs::metadata(&full).map(|meta| meta.is_dir()).unwrap_or(false);
        }
        let mut entry = Entry { name: item.file_name().to_string_lossy().into_owned(), is_dir, size: None, key: None };
        if is_dir {
            entry.key = Some(display(fs::canonicalize(&full).unwrap_or(full)));
        } else if sizes {
            entry.size = fs::symlink_metadata(&full).ok().map(|meta| meta.len());
        }
        entries.push(entry);
    }
    Ok(entries)
}

/// The canonical form of a folder, or an error when it is not one.
#[tauri::command]
async fn folder_key(path: String) -> Result<String, String> {
    let meta = fs::metadata(&path).map_err(friendly)?;
    if !meta.is_dir() {
        return Err(format!("Not a directory: {path}"));
    }
    Ok(display(fs::canonicalize(&path).map_err(friendly)?))
}

#[tauri::command]
async fn stat_path(root: String, path: String) -> Option<Stat> {
    fs::metadata(resolve(&root, &path)).ok().map(|meta| Stat { is_dir: meta.is_dir(), size: meta.len() })
}

#[tauri::command]
async fn make_dir(root: String, path: String) -> Result<(), String> {
    fs::create_dir_all(resolve(&root, &path)).map_err(friendly)
}

#[tauri::command]
async fn write_text(root: String, path: String, contents: String) -> Result<(), String> {
    fs::write(resolve(&root, &path), contents).map_err(friendly)
}

#[tauri::command]
async fn read_text(root: String, path: String) -> Option<String> {
    fs::read_to_string(resolve(&root, &path)).ok()
}

#[tauri::command]
async fn open_folder(root: String, path: String) -> Result<(), String> {
    tauri_plugin_opener::open_path(resolve(&root, &path), None::<&str>).map_err(|error| error.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            list_dir,
            folder_key,
            stat_path,
            make_dir,
            write_text,
            read_text,
            open_folder
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
