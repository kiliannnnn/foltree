use serde::{Serialize, Deserialize};
use std::fs;
use std::path::PathBuf;
use uuid::Uuid;
use tauri::path::BaseDirectory;
use tauri::Manager;

#[derive(Serialize, Deserialize, Clone)]
struct User {
    id: String,
    name: String,
    email: String,
    deleted: bool,
}

fn get_data_file_path(app: &tauri::AppHandle) -> PathBuf {
    app.path()
        .resolve("users.json", BaseDirectory::AppConfig)
        .unwrap_or_else(|_| PathBuf::from("./users.json"))
}

fn ensure_data_file(app: &tauri::AppHandle) {
    let file = get_data_file_path(app);
    if !file.exists() {
        if let Some(parent) = file.parent() {
            let _ = fs::create_dir_all(parent);
        }
        let _ = fs::write(&file, "[]");
    }
}

fn read_users(app: &tauri::AppHandle) -> Vec<User> {
    ensure_data_file(app);
    let file = get_data_file_path(app);
    if let Ok(data) = fs::read_to_string(&file) {
        serde_json::from_str(&data).unwrap_or_default()
    } else {
        vec![]
    }
}

fn write_users(app: &tauri::AppHandle, users: &Vec<User>) {
    let file = get_data_file_path(app);
    let _ = fs::write(file, serde_json::to_string_pretty(users).unwrap());
}

#[tauri::command]
fn list_users(app: tauri::AppHandle, include_deleted: Option<bool>) -> Vec<User> {
    let users = read_users(&app);
    if include_deleted.unwrap_or(false) {
        users
    } else {
        users.into_iter().filter(|u| !u.deleted).collect()
    }
}

#[tauri::command]
fn add_user(app: tauri::AppHandle, name: String, email: String) -> User {
    let mut users = read_users(&app);
    let user = User {
        id: Uuid::new_v4().to_string(),
        name,
        email,
        deleted: false,
    };
    users.push(user.clone());
    write_users(&app, &users);
    user
}

#[tauri::command]
fn update_user(app: tauri::AppHandle, id: String, name: Option<String>, email: Option<String>) -> Option<User> {
    let mut users = read_users(&app);
    let mut updated = None;
    for user in &mut users {
        if user.id == id && !user.deleted {
            if let Some(n) = name.clone() { user.name = n; }
            if let Some(e) = email.clone() { user.email = e; }
            updated = Some(user.clone());
            break;
        }
    }
    write_users(&app, &users);
    updated
}

#[tauri::command]
fn delete_user(app: tauri::AppHandle, id: String) -> bool {
    let mut users = read_users(&app);
    let mut found = false;
    for user in &mut users {
        if user.id == id && !user.deleted {
            user.deleted = true;
            found = true;
            break;
        }
    }
    write_users(&app, &users);
    found
}

#[tauri::command]
fn restore_user(app: tauri::AppHandle, id: String) -> bool {
    let mut users = read_users(&app);
    let mut found = false;
    for user in &mut users {
        if user.id == id && user.deleted {
            user.deleted = false;
            found = true;
            break;
        }
    }
    write_users(&app, &users);
    found
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_handle = app.handle();
            ensure_data_file(&app_handle);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            list_users,
            add_user,
            update_user,
            delete_user,
            restore_user
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
