use anyhow::Result;
use clap::{Args, Parser, Subcommand};
use clap_complete::Shell;

use crate::commands::{auth, billing, completions, doctor, uninstall, update};
use crate::context::OutputCtx;
use crate::ui::{banner, output, theme};
use crate::{config, dashboard, menu};

#[derive(Parser)]
#[command(
    name = "foltree",
    version,
    about = "Galaxy — a beautiful terminal companion for your account, billing and subscription"
)]
pub struct Cli {
    #[command(subcommand)]
    command: Option<Command>,

    /// Override the backend base URL (else FOLTREE_API_BASE / API_BASE).
    #[arg(long, global = true, value_name = "URL")]
    api_base: Option<String>,

    /// Use a specific bearer token instead of the stored session.
    #[arg(long, global = true, value_name = "TOKEN")]
    token: Option<String>,

    /// Emit machine-readable JSON instead of styled output.
    #[arg(long, global = true)]
    json: bool,

    /// Disable colored output (also honored via NO_COLOR / non-TTY).
    #[arg(long, global = true)]
    no_color: bool,
}

#[derive(Subcommand)]
pub enum Command {
    /// Manage your account session (defaults to `status`).
    Auth(AuthArgs),
    /// Manage your subscription (defaults to `status`).
    Subscription(SubscriptionArgs),
    /// Leave an anonymous tip, for example `tip 5.50`.
    Tip { amount: String },
    /// Open the full-screen interactive dashboard.
    Dashboard,
    /// Check your environment, connectivity and session.
    Doctor,
    /// Read or write persisted settings (e.g. the API URL).
    Config(ConfigArgs),
    /// Print a shell completion script (bash, zsh, fish, …).
    Completions {
        #[arg(value_enum)]
        shell: Shell,
    },
    /// Update the CLI to the latest release.
    Update {
        #[arg(long)]
        tag: Option<String>,
    },
    /// Remove the CLI binary.
    Uninstall,
}

#[derive(Args)]
pub struct AuthArgs {
    #[command(subcommand)]
    command: Option<AuthCommand>,
}

#[derive(Subcommand)]
enum AuthCommand {
    /// Sign in (prompts for credentials when not provided).
    Login { email: Option<String> },
    /// Sign out and forget the stored session.
    Logout,
    /// Show the signed-in account.
    Status,
}

#[derive(Args)]
pub struct ConfigArgs {
    #[command(subcommand)]
    command: ConfigCommand,
}

#[derive(Subcommand)]
enum ConfigCommand {
    /// Set a setting, e.g. `config set api-base https://api.example.com`.
    Set { key: String, value: String },
    /// Print a setting, or all settings when no key is given.
    Get { key: Option<String> },
    /// Print the path to the config file.
    Path,
}

#[derive(Args)]
pub struct SubscriptionArgs {
    #[command(subcommand)]
    command: Option<SubscriptionCommand>,
}

#[derive(Subcommand)]
enum SubscriptionCommand {
    /// List available plans.
    Plans,
    /// Show your current subscription.
    Status,
    /// Start a checkout for a plan.
    Subscribe { plan: String },
    /// Switch to a different plan.
    Change { plan: String },
    /// Cancel at the end of the billing period.
    Cancel {
        #[arg(long)]
        reason: Option<String>,
        #[arg(long)]
        comment: Option<String>,
    },
    /// Resume a subscription scheduled to cancel.
    Resume,
    /// Open the billing portal.
    Portal,
}

pub async fn run_cli() -> Result<()> {
    dotenvy::dotenv().ok();
    let cli = Cli::parse();
    OutputCtx::init(cli.json, cli.no_color, cli.api_base.clone(), cli.token.clone());

    match cli.command {
        // Bare `galaxy`: a friendly menu on a TTY, a scriptable summary otherwise.
        None => {
            if OutputCtx::interactive() {
                menu::run().await
            } else {
                overview().await
            }
        }
        Some(command) => dispatch(command).await,
    }
}

async fn dispatch(command: Command) -> Result<()> {
    match command {
        Command::Auth(args) => match args.command {
            Some(AuthCommand::Login { email }) => auth::login(email).await,
            Some(AuthCommand::Logout) => auth::logout().await,
            Some(AuthCommand::Status) | None => auth::status().await,
        },
        Command::Subscription(args) => match args.command {
            Some(SubscriptionCommand::Plans) => billing::plans().await,
            Some(SubscriptionCommand::Subscribe { plan }) => billing::subscribe(plan).await,
            Some(SubscriptionCommand::Change { plan }) => billing::change(plan).await,
            Some(SubscriptionCommand::Cancel { reason, comment }) => {
                billing::cancel(reason, comment).await
            }
            Some(SubscriptionCommand::Resume) => billing::resume().await,
            Some(SubscriptionCommand::Portal) => billing::portal().await,
            Some(SubscriptionCommand::Status) | None => billing::status().await,
        },
        Command::Tip { amount } => billing::tip(amount).await,
        Command::Dashboard => dashboard::run().await,
        Command::Doctor => doctor::run().await,
        Command::Config(args) => match args.command {
            ConfigCommand::Set { key, value } => config::set(&key, &value),
            ConfigCommand::Get { key } => config::get(key),
            ConfigCommand::Path => config::show_path(),
        },
        Command::Completions { shell } => completions::run(shell),
        Command::Update { tag } => update::run(tag).await,
        Command::Uninstall => uninstall::run().await,
    }
}

/// Non-interactive bare invocation: a branded status summary + next steps.
async fn overview() -> Result<()> {
    let session = auth::current_session().await.ok().flatten();
    let subscription = if session.is_some() {
        billing::fetch_subscription().await.ok().flatten()
    } else {
        None
    };

    if OutputCtx::json() {
        return output::json_value(&serde_json::json!({
            "version": env!("CARGO_PKG_VERSION"),
            "signedIn": session.is_some(),
            "user": session.as_ref().map(|value| serde_json::json!({
                "id": value.user.id, "email": value.user.email
            })),
        }));
    }

    banner::print_header(env!("CARGO_PKG_VERSION"));
    match &session {
        Some(value) => {
            output::info(&format!("Signed in as {}", theme::bold(value.user.label())));
            println!("  {}", billing::summary_line(&subscription));
        }
        None => output::note("Not signed in — run `foltree auth login`."),
    }
    println!();
    output::note("Try:");
    output::hint("galaxy                  interactive menu");
    output::hint("galaxy dashboard        live TUI");
    output::hint("galaxy subscription     your plan");
    output::hint("galaxy doctor           check your setup");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::{Command, SubscriptionCommand};
    use crate::cli::Cli;
    use clap::Parser;

    fn parse(args: &[&str]) -> Cli {
        Cli::try_parse_from(args).unwrap()
    }

    #[test]
    fn allows_bare_invocation() {
        assert!(parse(&["galaxy"]).command.is_none());
    }

    #[test]
    fn parses_tip_amount() {
        match parse(&["galaxy", "tip", "5.50"]).command {
            Some(Command::Tip { amount }) => assert_eq!(amount, "5.50"),
            _ => panic!("expected tip command"),
        }
    }

    #[test]
    fn parses_positional_plan() {
        match parse(&["galaxy", "subscription", "subscribe", "pro"]).command {
            Some(Command::Subscription(args)) => {
                assert!(matches!(
                    args.command,
                    Some(SubscriptionCommand::Subscribe { plan }) if plan == "pro"
                ));
            }
            _ => panic!("expected subscription subscribe"),
        }
    }

    #[test]
    fn group_defaults_to_no_subcommand() {
        match parse(&["galaxy", "subscription"]).command {
            Some(Command::Subscription(args)) => assert!(args.command.is_none()),
            _ => panic!("expected subscription group"),
        }
    }

    #[test]
    fn accepts_global_flags_after_subcommand() {
        let cli = parse(&["galaxy", "subscription", "plans", "--json", "--api-base", "http://x"]);
        assert!(cli.json);
        assert_eq!(cli.api_base.as_deref(), Some("http://x"));
    }
}
