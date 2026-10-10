use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::api;
use crate::context::OutputCtx;
use crate::ui::{output, spinner, symbols, table, theme};

// ---- Data model ----------------------------------------------------------

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BillingProduct {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub description: Option<String>,
    pub price_label: String,
    #[serde(default)]
    pub featured: bool,
    #[serde(default)]
    pub recurring: bool,
    #[serde(default)]
    pub trial_label: Option<String>,
}

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Subscription {
    pub product_id: String,
    pub product_name: String,
    pub status: String,
    pub current_period_end: String,
    pub cancel_at_period_end: bool,
}

#[derive(Deserialize)]
struct BillingProductsResponse {
    products: Vec<BillingProduct>,
}

#[derive(Deserialize)]
struct BillingSessionResponse {
    url: String,
}

#[derive(Deserialize)]
struct SubscriptionResponse {
    subscription: Option<Subscription>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct PlanRequest {
    plan_id: String,
}

// ---- Fetchers (pure data, reused by commands, menu and dashboard) ---------

pub async fn fetch_plans() -> Result<Vec<BillingProduct>> {
    let base = api::api_base();
    let response = api::client()
        .get(format!("{base}/billing/products?placement=pricing"))
        .send()
        .await
        .context("failed to contact billing API")?;
    Ok(api::response_json::<BillingProductsResponse>(response)
        .await?
        .products)
}

pub async fn fetch_subscription() -> Result<Option<Subscription>> {
    let base = api::api_base();
    let response = api::authenticated(api::client().get(format!("{base}/billing/subscription")))
        .await?
        .send()
        .await
        .context("failed to contact billing API")?;
    Ok(api::response_json::<SubscriptionResponse>(response)
        .await?
        .subscription)
}

async fn fetch_tip_product(base: &str) -> Result<BillingProduct> {
    let response = api::client()
        .get(format!("{base}/billing/products?placement=tip"))
        .send()
        .await
        .context("failed to contact billing API")?;
    api::response_json::<BillingProductsResponse>(response)
        .await?
        .products
        .into_iter()
        .next()
        .context("no tip product is configured")
}

// ---- Action helpers (return data/URLs; reused by commands + dashboard) ----

pub async fn subscribe_url(plan: String) -> Result<String> {
    let base = api::api_base();
    let response = api::authenticated(
        api::client()
            .post(format!("{base}/billing/subscription/subscribe"))
            .json(&PlanRequest { plan_id: plan }),
    )
    .await?
    .send()
    .await
    .context("failed to contact billing API")?;
    Ok(api::response_json::<BillingSessionResponse>(response).await?.url)
}

pub async fn portal_url() -> Result<String> {
    let base = api::api_base();
    let response = api::authenticated(
        api::client()
            .post(format!("{base}/billing/subscription/portal"))
            .json(&json!({})),
    )
    .await?
    .send()
    .await
    .context("failed to contact billing API")?;
    Ok(api::response_json::<BillingSessionResponse>(response).await?.url)
}

pub async fn tip_url(amount: String) -> Result<String> {
    let cents = parse_major_amount(&amount)?;
    let base = api::api_base();
    let product = fetch_tip_product(&base).await?;
    let response = api::client()
        .post(format!("{base}/billing/tips/checkout"))
        .json(&json!({ "productId": product.id, "amount": cents }))
        .send()
        .await
        .context("failed to contact billing API")?;
    Ok(api::response_json::<BillingSessionResponse>(response).await?.url)
}

pub async fn change_plan(plan: String) -> Result<Option<Subscription>> {
    mutate("/billing/subscription/change", json!({ "planId": plan })).await
}

async fn mutate(path: &str, body: serde_json::Value) -> Result<Option<Subscription>> {
    let base = api::api_base();
    let response = api::authenticated(api::client().post(format!("{base}{path}")).json(&body))
        .await?
        .send()
        .await
        .context("failed to contact billing API")?;
    Ok(api::response_json::<SubscriptionResponse>(response)
        .await?
        .subscription)
}

// ---- Commands ------------------------------------------------------------

pub async fn plans() -> Result<()> {
    let products = spinner::with_spinner("Loading plans…", fetch_plans()).await?;
    if OutputCtx::json() {
        return output::json_value(&products);
    }
    let current = fetch_subscription().await.ok().flatten().map(|s| s.product_id);
    render_plans(&products, current.as_deref());
    Ok(())
}

pub async fn status() -> Result<()> {
    let subscription =
        spinner::with_spinner("Loading subscription…", fetch_subscription()).await?;
    if OutputCtx::json() {
        return output::json_value(&json!({ "subscription": subscription }));
    }
    match subscription {
        Some(value) => render_subscription(&value),
        None => output::info("No current subscription."),
    }
    Ok(())
}

pub async fn tip(amount: String) -> Result<()> {
    let url = spinner::with_spinner("Creating tip checkout…", tip_url(amount)).await?;
    emit_url(&url)
}

pub async fn subscribe(plan: String) -> Result<()> {
    let url = spinner::with_spinner("Creating checkout…", subscribe_url(plan)).await?;
    emit_url(&url)
}

pub async fn portal() -> Result<()> {
    let url = spinner::with_spinner("Opening billing portal…", portal_url()).await?;
    emit_url(&url)
}

pub async fn change(plan: String) -> Result<()> {
    let subscription = spinner::with_spinner("Changing plan…", change_plan(plan)).await?;
    finish_mutation(subscription, "Plan changed.")
}

pub async fn cancel(reason: Option<String>, comment: Option<String>) -> Result<()> {
    let subscription = spinner::with_spinner(
        "Cancelling subscription…",
        mutate("/billing/subscription/cancel", json!({ "reason": reason, "comment": comment })),
    )
    .await?;
    finish_mutation(subscription, "Subscription will cancel at the period end.")
}

pub async fn resume() -> Result<()> {
    let subscription = spinner::with_spinner(
        "Resuming subscription…",
        mutate("/billing/subscription/resume", json!({})),
    )
    .await?;
    finish_mutation(subscription, "Subscription resumed.")
}

// ---- Rendering -----------------------------------------------------------

pub fn render_plans(products: &[BillingProduct], current: Option<&str>) {
    if products.is_empty() {
        output::note("No subscription plans are available.");
        return;
    }
    let mut t = table::base();
    t.set_header(vec![
        table::Cell::new("Plan").fg(table::MUTED),
        table::Cell::new("Price").fg(table::MUTED),
        table::Cell::new("").fg(table::MUTED),
    ]);
    for product in products {
        let mut name = product.name.clone();
        if product.featured {
            name = format!("{name} {}", symbols::star());
        }
        let name_cell = table::Cell::new(name);
        let name_cell = if product.featured {
            name_cell.fg(table::AMBER)
        } else {
            name_cell
        };
        let marker = if current == Some(product.id.as_str()) {
            "current".to_string()
        } else {
            product.trial_label.clone().unwrap_or_default()
        };
        t.add_row(vec![
            name_cell,
            table::Cell::new(&product.price_label),
            table::Cell::new(marker).fg(table::MUTED),
        ]);
    }
    println!("{t}");
}

pub fn render_subscription(subscription: &Subscription) {
    output::heading(&subscription.product_name);
    output::kv("Status", &status_badge(&subscription.status, subscription.cancel_at_period_end));
    output::kv("Plan ID", &theme::muted(&subscription.product_id));
    output::kv("Renews", &format_date(&subscription.current_period_end));
    output::kv(
        "Cancels",
        if subscription.cancel_at_period_end {
            "at period end"
        } else {
            "no"
        },
    );
}

/// One-line subscription summary for banners/menus, e.g. `Pro · active`.
pub fn summary_line(subscription: &Option<Subscription>) -> String {
    match subscription {
        Some(value) => format!(
            "{} {} {}",
            theme::bold(&value.product_name),
            theme::muted("·"),
            status_badge(&value.status, value.cancel_at_period_end),
        ),
        None => theme::muted("no active subscription").to_string(),
    }
}

fn status_badge(status: &str, cancel_at_period_end: bool) -> String {
    let dot = symbols::dot();
    let badge = match status {
        "active" if cancel_at_period_end => theme::warning(&format!("{dot} active")),
        "active" => theme::success(&format!("{dot} active")),
        "trialing" => theme::teal(&format!("{dot} trialing")),
        "past_due" | "unpaid" => theme::warning(&format!("{} {status}", symbols::warn())),
        "canceled" | "incomplete" | "incomplete_expired" => {
            theme::danger(&format!("{} {status}", symbols::cross()))
        }
        other => format!("{dot} {other}"),
    };
    if cancel_at_period_end && status == "active" {
        format!("{badge} {}", theme::muted("(cancels at period end)"))
    } else {
        badge
    }
}

fn format_date(raw: &str) -> String {
    chrono::DateTime::parse_from_rfc3339(raw)
        .map(|date| date.format("%-d %b %Y").to_string())
        .unwrap_or_else(|_| raw.to_string())
}

fn emit_url(url: &str) -> Result<()> {
    if OutputCtx::json() {
        return output::json_value(&json!({ "url": url }));
    }
    output::success("Checkout ready");
    output::url(url);
    // Auto-open only in an interactive terminal; scripts/pipes just print it.
    if OutputCtx::interactive() {
        api::open_browser(url)?;
        output::note("Opened in your browser.");
    }
    Ok(())
}

fn finish_mutation(subscription: Option<Subscription>, ok_message: &str) -> Result<()> {
    if OutputCtx::json() {
        return output::json_value(&json!({ "subscription": subscription }));
    }
    output::success(ok_message);
    if let Some(value) = &subscription {
        println!();
        render_subscription(value);
    }
    Ok(())
}

// ---- Helpers -------------------------------------------------------------

pub fn parse_major_amount(value: &str) -> Result<u64> {
    let value = value.trim();
    if value.is_empty() || value.starts_with('-') {
        anyhow::bail!("tip amount must be a positive number");
    }
    let mut parts = value.split('.');
    let whole = parts.next().unwrap_or_default();
    let fractional = parts.next();
    if parts.next().is_some()
        || whole.is_empty()
        || !whole.chars().all(|character| character.is_ascii_digit())
    {
        anyhow::bail!("tip amount must be a positive number with at most two decimal places");
    }
    let cents = match fractional {
        None => 0,
        Some(value)
            if value.len() <= 2 && value.chars().all(|character| character.is_ascii_digit()) =>
        {
            match value.len() {
                0 => 0,
                1 => value.parse::<u64>()? * 10,
                _ => value.parse::<u64>()?,
            }
        }
        Some(_) => anyhow::bail!("tip amount must have at most two decimal places"),
    };
    let amount = whole
        .parse::<u64>()?
        .checked_mul(100)
        .and_then(|amount| amount.checked_add(cents))
        .context("tip amount is too large")?;
    if amount == 0 {
        anyhow::bail!("tip amount must be greater than zero");
    }
    Ok(amount)
}

#[cfg(test)]
mod tests {
    use super::parse_major_amount;

    #[test]
    fn converts_major_currency_amounts() {
        assert_eq!(parse_major_amount("5").unwrap(), 500);
        assert_eq!(parse_major_amount("5.5").unwrap(), 550);
        assert_eq!(parse_major_amount("5.50").unwrap(), 550);
        assert_eq!(parse_major_amount("0.01").unwrap(), 1);
    }

    #[test]
    fn rejects_invalid_currency_amounts() {
        for value in ["", "0", "-1", "1.234", "one", "1.2.3"] {
            assert!(parse_major_amount(value).is_err(), "{value} should fail");
        }
    }
}
