use std::env;
#[cfg(target_os = "windows")]
use std::process;

#[cfg(not(target_os = "windows"))]
use tokio::fs;

use anyhow::{Context, Result};

use crate::context::OutputCtx;
use crate::ui::{output, prompts};

pub async fn run() -> Result<()> {
    let current = env::current_exe().context("failed to locate foltree executable")?;

    if OutputCtx::interactive()
        && !prompts::confirm(&format!("Remove {}?", current.display()), false)?
    {
        output::note("Cancelled.");
        return Ok(());
    }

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
        if OutputCtx::json() {
            return output::json_value(&serde_json::json!({ "scheduled": current.display().to_string() }));
        }
        output::success(&format!("Scheduled removal of {}", current.display()));
        return Ok(());
    }

    #[cfg(not(target_os = "windows"))]
    {
        fs::remove_file(&current)
            .await
            .context("failed to delete foltree binary")?;
        if OutputCtx::json() {
            return output::json_value(&serde_json::json!({ "removed": current.display().to_string() }));
        }
        output::success(&format!("Removed {}", current.display()));
        Ok(())
    }
}
