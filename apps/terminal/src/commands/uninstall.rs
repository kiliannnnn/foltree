use std::env;
#[cfg(target_os = "windows")]
use std::process;

#[cfg(not(target_os = "windows"))]
use tokio::fs;

use anyhow::{Context, Result};

pub async fn run() -> Result<()> {
    let current = env::current_exe().context("failed to locate galaxy executable")?;

    #[cfg(target_os = "windows")]
    {
        let cmd = format!(
            "ping -n 5 127.0.0.1 >nul & del /F /Q \"{}\"",
            current.display()
        );
        process::Command::new("cmd")
            .args(["/C", &cmd])
            .spawn()
            .context("failed to schedule windows uninstall")?;
        println!("Scheduled removal of {}", current.display());
        return Ok(());
    }

    #[cfg(not(target_os = "windows"))]
    {
        fs::remove_file(&current)
            .await
            .context("failed to delete galaxy binary")?;
        println!("Removed {}", current.display());
    }

    #[cfg(not(target_os = "windows"))]
    Ok(())
}
