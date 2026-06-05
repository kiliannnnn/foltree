use crate::commands::{uninstall, update};
use anyhow::Result;
use clap::{Parser, Subcommand};

#[derive(Parser)]
#[command(
    name = "galaxy",
    version,
    about = "Reusable Rust terminal template for Galaxy projects"
)]
pub struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
pub enum Command {
    /// Update the installed galaxy binary from a GitHub release
    Update(UpdateArgs),
    /// Remove the installed galaxy binary
    Uninstall,
}

#[derive(Parser)]
pub struct UpdateArgs {
    /// Release tag to download when updating
    #[arg(long)]
    pub tag: Option<String>,
}

pub async fn run_cli() -> Result<()> {
    let cli = Cli::parse();
    match cli.command {
        Command::Update(args) => update::run(args.tag).await,
        Command::Uninstall => uninstall::run().await,
    }
}
