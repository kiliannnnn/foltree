//! Interactive top-level menu shown when `galaxy` is run with no subcommand on a
//! TTY. Reuses the same fetchers/renderers as the regular commands.

use std::fmt;

use anyhow::Result;

use crate::commands::{auth, billing, update};
use crate::dashboard;
use crate::ui::{banner, output, prompts, theme};

#[derive(Clone, Copy)]
enum Action {
    Subscription,
    Plans,
    Tip,
    Account,
    Dashboard,
    Update,
    Quit,
}

impl fmt::Display for Action {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let label = match self {
            Action::Subscription => "Subscription ▸",
            Action::Plans => "Browse plans",
            Action::Tip => "Leave a tip",
            Action::Account => "Account ▸",
            Action::Dashboard => "Open dashboard",
            Action::Update => "Check for updates",
            Action::Quit => "Quit",
        };
        f.write_str(label)
    }
}

#[derive(Clone, Copy)]
enum SubAction {
    Status,
    Subscribe,
    Change,
    Cancel,
    Resume,
    Portal,
    Back,
}

impl fmt::Display for SubAction {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let label = match self {
            SubAction::Status => "Status",
            SubAction::Subscribe => "Subscribe",
            SubAction::Change => "Change plan",
            SubAction::Cancel => "Cancel",
            SubAction::Resume => "Resume",
            SubAction::Portal => "Billing portal",
            SubAction::Back => "← Back",
        };
        f.write_str(label)
    }
}

pub async fn run() -> Result<()> {
    banner::print_header(env!("CARGO_PKG_VERSION"));
    let session = auth::current_session().await.ok().flatten();
    match &session {
        Some(value) => output::info(&format!("Signed in as {}", theme::bold(value.user.label()))),
        None => output::note("Not signed in — some actions need `foltree auth login`."),
    }
    println!();

    loop {
        let action = prompts::select(
            "What would you like to do?",
            vec![
                Action::Subscription,
                Action::Plans,
                Action::Tip,
                Action::Account,
                Action::Dashboard,
                Action::Update,
                Action::Quit,
            ],
        )?;
        println!();
        match action {
            Action::Plans => billing::plans().await?,
            Action::Subscription => subscription_menu().await?,
            Action::Tip => {
                let amount = prompts::text_with_default("Amount", "1")?;
                billing::tip(amount).await?;
            }
            Action::Account => account_menu().await?,
            Action::Dashboard => dashboard::run().await?,
            Action::Update => update::run(None).await?,
            Action::Quit => break,
        }
        println!();
    }
    Ok(())
}

async fn subscription_menu() -> Result<()> {
    let action = prompts::select(
        "Subscription",
        vec![
            SubAction::Status,
            SubAction::Subscribe,
            SubAction::Change,
            SubAction::Cancel,
            SubAction::Resume,
            SubAction::Portal,
            SubAction::Back,
        ],
    )?;
    println!();
    match action {
        SubAction::Status => billing::status().await?,
        SubAction::Subscribe => {
            if let Some(plan) = pick_plan("Subscribe to which plan?").await? {
                billing::subscribe(plan).await?;
            }
        }
        SubAction::Change => {
            if let Some(plan) = pick_plan("Change to which plan?").await? {
                billing::change(plan).await?;
            }
        }
        SubAction::Cancel => {
            let reason = cancel_reason()?;
            if prompts::confirm("Cancel your subscription at the period end?", false)? {
                billing::cancel(reason, None).await?;
            }
        }
        SubAction::Resume => billing::resume().await?,
        SubAction::Portal => billing::portal().await?,
        SubAction::Back => {}
    }
    Ok(())
}

async fn account_menu() -> Result<()> {
    #[derive(Clone, Copy)]
    enum A {
        Status,
        Login,
        Logout,
        Back,
    }
    impl fmt::Display for A {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            f.write_str(match self {
                A::Status => "Status",
                A::Login => "Sign in",
                A::Logout => "Sign out",
                A::Back => "← Back",
            })
        }
    }
    match prompts::select("Account", vec![A::Status, A::Login, A::Logout, A::Back])? {
        A::Status => auth::status().await?,
        A::Login => auth::login(None).await?,
        A::Logout => auth::logout().await?,
        A::Back => {}
    }
    Ok(())
}

/// Fetch plans and let the user pick one; returns the plan id.
async fn pick_plan(message: &str) -> Result<Option<String>> {
    let plans = billing::fetch_plans().await?;
    if plans.is_empty() {
        output::note("No plans are available.");
        return Ok(None);
    }
    let labels: Vec<PlanChoice> = plans
        .into_iter()
        .map(|product| PlanChoice {
            label: format!("{}  —  {}", product.name, product.price_label),
            id: product.id,
        })
        .collect();
    let chosen = prompts::select(message, labels)?;
    Ok(Some(chosen.id))
}

struct PlanChoice {
    label: String,
    id: String,
}

impl fmt::Display for PlanChoice {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.label)
    }
}

fn cancel_reason() -> Result<Option<String>> {
    #[derive(Clone, Copy)]
    struct Reason(&'static str, &'static str);
    impl fmt::Display for Reason {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            f.write_str(self.1)
        }
    }
    let reasons = vec![
        Reason("too_expensive", "Too expensive"),
        Reason("missing_features", "Missing features"),
        Reason("switched_service", "Switched service"),
        Reason("unused", "Not using it"),
        Reason("too_complex", "Too complex"),
        Reason("other", "Other / prefer not to say"),
    ];
    let chosen = prompts::select("Reason", reasons)?;
    Ok(Some(chosen.0.to_string()))
}
