//! Full-screen `foltree dashboard` (ratatui): account + subscription panes and a
//! selectable plans list. Pulls from the same billing/auth fetchers as the CLI.

use std::time::Duration;

use anyhow::Result;
use crossterm::event::{self, Event, KeyCode, KeyEventKind};
use ratatui::DefaultTerminal;
use ratatui::layout::{Constraint, Layout};
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, List, ListItem, ListState, Paragraph, Wrap};

use crate::api;
use crate::commands::auth::StoredSession;
use crate::commands::billing::{self, BillingProduct, Subscription};

const AMBER: Color = Color::Rgb(0xc9, 0x74, 0x2a);
const TEAL: Color = Color::Rgb(0x2f, 0x7d, 0x7a);
const MUTED: Color = Color::Rgb(0x6b, 0x77, 0x87);
const GREEN: Color = Color::Rgb(0x1f, 0x7d, 0x52);
const RED: Color = Color::Rgb(0xc0, 0x43, 0x2e);
const GOLD: Color = Color::Rgb(0xb8, 0x86, 0x0b);

struct State {
    session: Option<StoredSession>,
    subscription: Option<Subscription>,
    plans: Vec<BillingProduct>,
    list: ListState,
    status: String,
}

impl State {
    async fn load() -> Self {
        let session = auth_session().await;
        let subscription = if session.is_some() {
            billing::fetch_subscription().await.ok().flatten()
        } else {
            None
        };
        let plans = billing::fetch_plans().await.unwrap_or_default();
        let mut list = ListState::default();
        if !plans.is_empty() {
            list.select(Some(0));
        }
        Self {
            session,
            subscription,
            plans,
            list,
            status: "↑/↓ select · enter subscribe · s sign in · t tip · p portal · r refresh · q quit".into(),
        }
    }

    fn selected_plan(&self) -> Option<&BillingProduct> {
        self.list.selected().and_then(|index| self.plans.get(index))
    }

    fn move_selection(&mut self, delta: isize) {
        if self.plans.is_empty() {
            return;
        }
        let len = self.plans.len() as isize;
        let current = self.list.selected().unwrap_or(0) as isize;
        let next = (current + delta).rem_euclid(len);
        self.list.select(Some(next as usize));
    }
}

async fn auth_session() -> Option<StoredSession> {
    crate::commands::auth::current_session().await.ok().flatten()
}

pub async fn run() -> Result<()> {
    let mut state = State::load().await;
    let mut terminal = ratatui::init();
    let result = run_loop(&mut terminal, &mut state).await;
    ratatui::restore();
    result
}

async fn run_loop(terminal: &mut DefaultTerminal, state: &mut State) -> Result<()> {
    loop {
        terminal.draw(|frame| draw(frame, state))?;
        if event::poll(Duration::from_millis(200))? {
            if let Event::Key(key) = event::read()? {
                if key.kind != KeyEventKind::Press {
                    continue;
                }
                match key.code {
                    KeyCode::Char('q') | KeyCode::Esc => break,
                    KeyCode::Char('r') => *state = State::load().await,
                    KeyCode::Down | KeyCode::Char('j') => state.move_selection(1),
                    KeyCode::Up | KeyCode::Char('k') => state.move_selection(-1),
                    KeyCode::Enter => act_enter(state).await,
                    KeyCode::Char('s') => sign_in(terminal, state).await?,
                    KeyCode::Char('p') => act_portal(state).await,
                    KeyCode::Char('t') => act_tip(state).await,
                    _ => {}
                }
            }
        }
    }
    Ok(())
}

fn draw(frame: &mut ratatui::Frame, state: &mut State) {
    let area = frame.area();
    let rows = Layout::vertical([
        Constraint::Length(1),
        Constraint::Length(8),
        Constraint::Min(3),
        Constraint::Length(1),
    ])
    .split(area);
    let top = Layout::horizontal([Constraint::Percentage(50), Constraint::Percentage(50)]).split(rows[1]);

    // Header
    let header = Line::from(vec![
        Span::styled("✦ Foltree", Style::new().fg(AMBER).add_modifier(Modifier::BOLD)),
        Span::styled(
            format!("  dashboard · v{}", env!("CARGO_PKG_VERSION")),
            Style::new().fg(MUTED),
        ),
    ]);
    frame.render_widget(Paragraph::new(header), rows[0]);

    // Account pane — identity + current subscription, or a sign-in prompt.
    let account_lines = match &state.session {
        Some(session) => {
            let mut lines = vec![
                Line::from(Span::styled(
                    session.user.label().to_string(),
                    Style::new().add_modifier(Modifier::BOLD),
                )),
                Line::from(Span::styled("● signed in", Style::new().fg(GREEN))),
                Line::from(""),
            ];
            match &state.subscription {
                Some(sub) => {
                    lines.push(Line::from(Span::styled(
                        sub.product_name.clone(),
                        Style::new().add_modifier(Modifier::BOLD),
                    )));
                    lines.push(status_line(&sub.status, sub.cancel_at_period_end));
                    lines.push(Line::from(Span::styled(
                        format!("renews {}", format_date(&sub.current_period_end)),
                        Style::new().fg(MUTED),
                    )));
                }
                None => lines.push(Line::from(Span::styled(
                    "No active subscription",
                    Style::new().fg(MUTED),
                ))),
            }
            lines
        }
        None => vec![
            Line::from(Span::styled("Not signed in", Style::new().add_modifier(Modifier::BOLD))),
            Line::from(""),
            Line::from(Span::styled("press s to sign in", Style::new().fg(AMBER))),
        ],
    };
    frame.render_widget(
        Paragraph::new(account_lines)
            .block(titled("Account"))
            .wrap(Wrap { trim: true }),
        top[0],
    );

    // Plan pane — live details of the highlighted plan in the list below.
    let current = state.subscription.as_ref().map(|sub| sub.product_id.clone());
    let plan_lines = match state.selected_plan() {
        Some(plan) => {
            let mut title = vec![Span::styled(
                plan.name.clone(),
                Style::new().add_modifier(Modifier::BOLD),
            )];
            if plan.featured {
                title.push(Span::styled(" ★", Style::new().fg(AMBER)));
            }
            let mut lines = vec![
                Line::from(title),
                Line::from(Span::styled(plan.price_label.clone(), Style::new().fg(AMBER))),
                Line::from(Span::styled(
                    if plan.recurring { "Subscription" } else { "One-time" },
                    Style::new().fg(MUTED),
                )),
            ];
            if let Some(trial) = &plan.trial_label {
                lines.push(Line::from(Span::styled(trial.clone(), Style::new().fg(TEAL))));
            }
            if let Some(description) = &plan.description {
                lines.push(Line::from(Span::styled(description.clone(), Style::new().fg(MUTED))));
            }
            if current.as_deref() == Some(plan.id.as_str()) {
                lines.push(Line::from(Span::styled("● current plan", Style::new().fg(GREEN))));
            }
            lines
        }
        None => vec![Line::from(Span::styled("No plans available", Style::new().fg(MUTED)))],
    };
    frame.render_widget(
        Paragraph::new(plan_lines)
            .block(titled("Plan"))
            .wrap(Wrap { trim: true }),
        top[1],
    );

    // Plans list
    let items: Vec<ListItem> = state
        .plans
        .iter()
        .map(|plan| {
            let mut spans = vec![Span::raw(plan.name.clone())];
            if plan.featured {
                spans.push(Span::styled(" ★", Style::new().fg(AMBER)));
            }
            spans.push(Span::styled(
                format!("   {}", plan.price_label),
                Style::new().fg(MUTED),
            ));
            if current.as_deref() == Some(plan.id.as_str()) {
                spans.push(Span::styled("   ● current", Style::new().fg(GREEN)));
            }
            ListItem::new(Line::from(spans))
        })
        .collect();
    let list = List::new(items)
        .block(titled("Plans"))
        .highlight_symbol("❯ ")
        .highlight_style(Style::new().fg(AMBER).add_modifier(Modifier::BOLD));
    frame.render_stateful_widget(list, rows[2], &mut state.list);

    // Status bar
    frame.render_widget(
        Paragraph::new(Line::from(Span::styled(state.status.clone(), Style::new().fg(MUTED)))),
        rows[3],
    );
}

fn titled(title: &str) -> Block<'_> {
    Block::bordered()
        .border_style(Style::new().fg(MUTED))
        .title(Span::styled(title, Style::new().fg(TEAL).add_modifier(Modifier::BOLD)))
}

fn status_line(status: &str, cancel_at_period_end: bool) -> Line<'static> {
    let (color, glyph) = match status {
        "active" if cancel_at_period_end => (GOLD, "●"),
        "active" => (GREEN, "●"),
        "trialing" => (TEAL, "●"),
        "past_due" | "unpaid" => (GOLD, "⚠"),
        "canceled" | "incomplete" | "incomplete_expired" => (RED, "✖"),
        _ => (MUTED, "●"),
    };
    let mut text = format!("{glyph} {status}");
    if cancel_at_period_end && status == "active" {
        text.push_str(" (cancels at period end)");
    }
    Line::from(Span::styled(text, Style::new().fg(color)))
}

fn format_date(raw: &str) -> String {
    chrono::DateTime::parse_from_rfc3339(raw)
        .map(|date| date.format("%-d %b %Y").to_string())
        .unwrap_or_else(|_| raw.to_string())
}

async fn act_enter(state: &mut State) {
    let Some(plan) = state.selected_plan() else { return };
    let plan_id = plan.id.clone();
    if state.session.is_none() {
        state.status = "Sign in first: run `foltree auth login`".into();
        return;
    }
    let current = state.subscription.as_ref().map(|sub| sub.product_id.clone());
    if let Some(current) = current {
        if current == plan_id {
            state.status = "Already on this plan".into();
            return;
        }
        match billing::change_plan(plan_id).await {
            Ok(subscription) => {
                state.subscription = subscription;
                state.status = "Plan changed".into();
            }
            Err(error) => state.status = format!("Error: {error}"),
        }
    } else {
        match billing::subscribe_url(plan_id).await {
            Ok(url) => {
                let _ = api::open_browser(&url);
                state.status = "Opened checkout in your browser".into();
            }
            Err(error) => state.status = format!("Error: {error}"),
        }
    }
}

/// Suspend the TUI, run the interactive login on the normal screen, then resume
/// and reload — makes the Account pane actionable when signed out.
async fn sign_in(terminal: &mut DefaultTerminal, state: &mut State) -> Result<()> {
    ratatui::restore();
    let result = crate::commands::auth::login(None).await;
    *terminal = ratatui::init();
    let _ = terminal.clear();
    match result {
        Ok(()) => {
            *state = State::load().await;
            state.status = "Signed in".into();
        }
        Err(error) => state.status = format!("Sign-in failed: {error}"),
    }
    Ok(())
}

async fn act_portal(state: &mut State) {
    if state.session.is_none() {
        state.status = "Sign in first: run `foltree auth login`".into();
        return;
    }
    match billing::portal_url().await {
        Ok(url) => {
            let _ = api::open_browser(&url);
            state.status = "Opened billing portal in your browser".into();
        }
        Err(error) => state.status = format!("Error: {error}"),
    }
}

async fn act_tip(state: &mut State) {
    match billing::tip_url("1".into()).await {
        Ok(url) => {
            let _ = api::open_browser(&url);
            state.status = "Opened tip checkout in your browser".into();
        }
        Err(error) => state.status = format!("Error: {error}"),
    }
}
