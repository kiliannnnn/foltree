use crate::commands::{auth, billing, uninstall, update};
use anyhow::Result;
use clap::{Args, Parser, Subcommand};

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
    Update(UpdateArgs),
    Uninstall,
    Auth(AuthArgs),
    /// Leave an anonymous tip using a major currency amount, for example `tip 5.50`
    Tip {
        amount: String,
        #[arg(long)]
        api_base: Option<String>,
        #[arg(long)]
        open: bool,
    },
    Subscription(SubscriptionArgs),
}

#[derive(Parser)]
pub struct UpdateArgs {
    #[arg(long)]
    pub tag: Option<String>,
}

#[derive(Args)]
pub struct AuthArgs {
    #[command(subcommand)]
    pub command: AuthCommand,
}
#[derive(Subcommand)]
pub enum AuthCommand {
    Login {
        #[arg(long)]
        email: Option<String>,
    },
    Logout,
    Status,
}

#[derive(Args)]
pub struct SubscriptionArgs {
    #[command(subcommand)]
    pub command: SubscriptionCommand,
}
#[derive(Subcommand)]
pub enum SubscriptionCommand {
    Plans {
        #[arg(long)]
        api_base: Option<String>,
    },
    Status {
        #[arg(long)]
        token: Option<String>,
        #[arg(long)]
        api_base: Option<String>,
    },
    Subscribe {
        #[arg(long)]
        plan: String,
        #[arg(long)]
        token: Option<String>,
        #[arg(long)]
        api_base: Option<String>,
        #[arg(long)]
        open: bool,
    },
    Change {
        #[arg(long)]
        plan: String,
        #[arg(long)]
        token: Option<String>,
        #[arg(long)]
        api_base: Option<String>,
    },
    Cancel {
        #[arg(long)]
        reason: Option<String>,
        #[arg(long)]
        comment: Option<String>,
        #[arg(long)]
        token: Option<String>,
        #[arg(long)]
        api_base: Option<String>,
    },
    Resume {
        #[arg(long)]
        token: Option<String>,
        #[arg(long)]
        api_base: Option<String>,
    },
    Portal {
        #[arg(long)]
        token: Option<String>,
        #[arg(long)]
        api_base: Option<String>,
        #[arg(long)]
        open: bool,
    },
}

pub async fn run_cli() -> Result<()> {
    dotenvy::dotenv().ok();
    let cli = Cli::parse();
    match cli.command {
        Command::Update(args) => update::run(args.tag).await,
        Command::Uninstall => uninstall::run().await,
        Command::Auth(args) => match args.command {
            AuthCommand::Login { email } => auth::login(email).await,
            AuthCommand::Logout => auth::logout().await,
            AuthCommand::Status => auth::status().await,
        },
        Command::Tip {
            amount,
            api_base,
            open,
        } => billing::tip(amount, api_base, open).await,
        Command::Subscription(args) => match args.command {
            SubscriptionCommand::Plans { api_base } => billing::plans(api_base).await,
            SubscriptionCommand::Status { token, api_base } => {
                billing::status(token, api_base).await
            }
            SubscriptionCommand::Subscribe {
                plan,
                token,
                api_base,
                open,
            } => billing::subscribe(plan, token, api_base, open).await,
            SubscriptionCommand::Change {
                plan,
                token,
                api_base,
            } => billing::change(plan, token, api_base).await,
            SubscriptionCommand::Cancel {
                reason,
                comment,
                token,
                api_base,
            } => billing::cancel(reason, comment, token, api_base).await,
            SubscriptionCommand::Resume { token, api_base } => {
                billing::resume(token, api_base).await
            }
            SubscriptionCommand::Portal {
                token,
                api_base,
                open,
            } => billing::portal(token, api_base, open).await,
        },
    }
}

#[cfg(test)]
mod tests {
    use super::{Cli, Command};
    use clap::Parser;

    #[test]
    fn parses_top_level_tip_amount() {
        let cli = Cli::try_parse_from(["galaxy", "tip", "5.50", "--open"]).unwrap();
        match cli.command {
            Command::Tip { amount, open, .. } => {
                assert_eq!(amount, "5.50");
                assert!(open);
            }
            _ => panic!("expected tip command"),
        }
    }

    #[test]
    fn rejects_removed_billing_command_group() {
        assert!(Cli::try_parse_from(["galaxy", "billing", "tip", "5"]).is_err());
    }
}
