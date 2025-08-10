
use serde::{Serialize, Deserialize};
use std::fs;
use std::path::PathBuf;
use uuid::Uuid;
use dirs;

#[derive(Serialize, Deserialize, Clone)]
struct User {
    id: String,
    name: String,
    email: String,
    deleted: bool,
}

fn get_data_file_path() -> PathBuf {
    dirs::config_dir()
        .unwrap()
        .join("galaxy")
        .join("users.json")
}

fn ensure_data_file() {
    let file = get_data_file_path();
    if !file.exists() {
        let _ = fs::create_dir_all(file.parent().unwrap());
        let _ = fs::write(&file, "[]");
    }
}

fn read_users() -> Vec<User> {
    ensure_data_file();
    let file = get_data_file_path();
    if let Ok(data) = fs::read_to_string(&file) {
        serde_json::from_str(&data).unwrap_or_default()
    } else {
        vec![]
    }
}

fn write_users(users: &Vec<User>) {
    let file = get_data_file_path();
    let _ = fs::write(file, serde_json::to_string_pretty(users).unwrap());
}

#[tauri::command]
fn list_users(include_deleted: Option<bool>) -> Vec<User> {
    let users = read_users();
    if include_deleted.unwrap_or(false) {
        users
    } else {
        users.into_iter().filter(|u| !u.deleted).collect()
    }
}

#[tauri::command]
fn add_user(name: String, email: String) -> User {
    let mut users = read_users();
    let user = User {
        id: Uuid::new_v4().to_string(),
        name,
        email,
        deleted: false,
    };
    users.push(user.clone());
    write_users(&users);
    user
}

#[tauri::command]
fn update_user(id: String, name: Option<String>, email: Option<String>) -> Option<User> {
    let mut users = read_users();
    let mut updated = None;
    for user in &mut users {
        if user.id == id && !user.deleted {
            if let Some(n) = name.clone() { user.name = n; }
            if let Some(e) = email.clone() { user.email = e; }
            updated = Some(user.clone());
            break;
        }
    }
    write_users(&users);
    updated
}

#[tauri::command]
fn delete_user(id: String) -> bool {
    let mut users = read_users();
    let mut found = false;
    for user in &mut users {
        if user.id == id && !user.deleted {
            user.deleted = true;
            found = true;
            break;
        }
    }
    write_users(&users);
    found
}

#[tauri::command]
fn restore_user(id: String) -> bool {
    let mut users = read_users();
    let mut found = false;
    for user in &mut users {
        if user.id == id && user.deleted {
            user.deleted = false;
            found = true;
            break;
        }
    }
    write_users(&users);
    found
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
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
