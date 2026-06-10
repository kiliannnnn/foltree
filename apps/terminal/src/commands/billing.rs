use std::{env, process::Command};

use anyhow::{Context, Result, bail};
use reqwest::{Client, RequestBuilder};
use serde::{Deserialize, Serialize};

use super::auth;

const API_BASE_ENV: &str = "GALAXY_API_BASE";

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct BillingProduct {
    id: String,
    name: String,
    description: Option<String>,
    price_label: String,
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
#[serde(rename_all = "camelCase")]
struct Subscription {
    product_id: String,
    product_name: String,
    status: String,
    current_period_end: String,
    cancel_at_period_end: bool,
}

#[derive(Deserialize)]
struct SubscriptionResponse {
    subscription: Option<Subscription>,
}

#[derive(Deserialize)]
struct BillingErrorResponse {
    message: Option<String>,
    code: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct PlanRequest {
    plan_id: String,
}

fn api_base(value: Option<String>) -> String {
    value
        .or_else(|| env::var(API_BASE_ENV).ok())
        .or_else(|| env::var("API_BASE").ok())
        .unwrap_or_else(|| "http://localhost:3000".to_string())
        .trim_end_matches('/')
        .to_string()
}

async fn response_json<T: for<'de> Deserialize<'de>>(response: reqwest::Response) -> Result<T> {
    let status = response.status();
    if status.is_success() {
        return response
            .json::<T>()
            .await
            .context("failed to parse billing response");
    }
    let body = response.json::<BillingErrorResponse>().await.ok();
    let message = body
        .as_ref()
        .and_then(|value| value.message.clone())
        .unwrap_or_else(|| format!("billing API returned {status}"));
    let code = body
        .and_then(|value| value.code)
        .unwrap_or_else(|| "billing_error".to_string());
    bail!("{code}: {message}")
}

async fn authenticated(request: RequestBuilder, token: Option<String>) -> Result<RequestBuilder> {
    Ok(request.bearer_auth(auth::access_token(token).await?))
}

pub async fn plans(api_base_arg: Option<String>) -> Result<()> {
    let response = Client::new()
        .get(format!(
            "{}/billing/products?placement=pricing",
            api_base(api_base_arg)
        ))
        .send()
        .await
        .context("failed to contact billing API")?;
    let products = response_json::<BillingProductsResponse>(response)
        .await?
        .products;
    if products.is_empty() {
        println!("No subscription plans are available.");
    }
    for product in products {
        println!("{}  {}  {}", product.id, product.name, product.price_label);
        if let Some(description) = product.description {
            println!("  {description}");
        }
    }
    Ok(())
}

pub fn parse_major_amount(value: &str) -> Result<u64> {
    let value = value.trim();
    if value.is_empty() || value.starts_with('-') {
        bail!("tip amount must be a positive number");
    }
    let mut parts = value.split('.');
    let whole = parts.next().unwrap_or_default();
    let fractional = parts.next();
    if parts.next().is_some()
        || whole.is_empty()
        || !whole.chars().all(|character| character.is_ascii_digit())
    {
        bail!("tip amount must be a positive number with at most two decimal places");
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
        Some(_) => bail!("tip amount must have at most two decimal places"),
    };
    let amount = whole
        .parse::<u64>()?
        .checked_mul(100)
        .and_then(|amount| amount.checked_add(cents))
        .context("tip amount is too large")?;
    if amount == 0 {
        bail!("tip amount must be greater than zero");
    }
    Ok(amount)
}

pub async fn tip(amount: String, api_base_arg: Option<String>, open: bool) -> Result<()> {
    let amount = parse_major_amount(&amount)?;
    let base = api_base(api_base_arg);
    let products = response_json::<BillingProductsResponse>(
        Client::new()
            .get(format!("{base}/billing/products?placement=tip"))
            .send()
            .await?,
    )
    .await?;
    let product = products
        .products
        .first()
        .context("no tip product is configured")?;
    let session = response_json::<BillingSessionResponse>(
        Client::new()
            .post(format!("{base}/billing/tips/checkout"))
            .json(&serde_json::json!({ "productId": product.id, "amount": amount }))
            .send()
            .await
            .context("failed to contact billing API")?,
    )
    .await?;
    output_url(&session.url, open)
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

pub async fn status(token: Option<String>, api_base_arg: Option<String>) -> Result<()> {
    let response = authenticated(
        Client::new().get(format!("{}/billing/subscription", api_base(api_base_arg))),
        token,
    )
    .await?
    .send()
    .await
    .context("failed to contact billing API")?;
    match response_json::<SubscriptionResponse>(response)
        .await?
        .subscription
    {
        Some(value) => {
            println!("{} ({})", value.product_name, value.product_id);
            println!("Status: {}", value.status);
            println!("Current period end: {}", value.current_period_end);
            println!("Cancels at period end: {}", value.cancel_at_period_end);
        }
        None => println!("No current subscription."),
    }
    Ok(())
}

pub async fn subscribe(
    plan: String,
    token: Option<String>,
    api_base_arg: Option<String>,
    open: bool,
) -> Result<()> {
    let response = authenticated(
        Client::new()
            .post(format!(
                "{}/billing/subscription/subscribe",
                api_base(api_base_arg)
            ))
            .json(&PlanRequest { plan_id: plan }),
        token,
    )
    .await?
    .send()
    .await?;
    output_url(
        &response_json::<BillingSessionResponse>(response).await?.url,
        open,
    )
}

pub async fn change(
    plan: String,
    token: Option<String>,
    api_base_arg: Option<String>,
) -> Result<()> {
    mutate(
        "/billing/subscription/change",
        serde_json::json!({ "planId": plan }),
        token,
        api_base_arg,
    )
    .await
}

pub async fn cancel(
    reason: Option<String>,
    comment: Option<String>,
    token: Option<String>,
    api_base_arg: Option<String>,
) -> Result<()> {
    mutate(
        "/billing/subscription/cancel",
        serde_json::json!({ "reason": reason, "comment": comment }),
        token,
        api_base_arg,
    )
    .await
}

pub async fn resume(token: Option<String>, api_base_arg: Option<String>) -> Result<()> {
    mutate(
        "/billing/subscription/resume",
        serde_json::json!({}),
        token,
        api_base_arg,
    )
    .await
}

pub async fn portal(token: Option<String>, api_base_arg: Option<String>, open: bool) -> Result<()> {
    let response = authenticated(
        Client::new()
            .post(format!(
                "{}/billing/subscription/portal",
                api_base(api_base_arg)
            ))
            .json(&serde_json::json!({})),
        token,
    )
    .await?
    .send()
    .await?;
    output_url(
        &response_json::<BillingSessionResponse>(response).await?.url,
        open,
    )
}

async fn mutate(
    path: &str,
    body: serde_json::Value,
    token: Option<String>,
    api_base_arg: Option<String>,
) -> Result<()> {
    let response = authenticated(
        Client::new()
            .post(format!("{}{}", api_base(api_base_arg), path))
            .json(&body),
        token,
    )
    .await?
    .send()
    .await
    .context("failed to contact billing API")?;
    let value = response_json::<SubscriptionResponse>(response).await?;
    if let Some(subscription) = value.subscription {
        println!("{}: {}", subscription.product_name, subscription.status);
    }
    Ok(())
}

fn output_url(url: &str, open: bool) -> Result<()> {
    println!("{url}");
    if open {
        open_browser(url)?;
    }
    Ok(())
}

fn open_browser(url: &str) -> Result<()> {
    let status = if cfg!(target_os = "macos") {
        Command::new("open").arg(url).status()
    } else if cfg!(target_os = "windows") {
        Command::new("cmd").args(["/C", "start", "", url]).status()
    } else {
        Command::new("xdg-open").arg(url).status()
    }
    .context("failed to launch the system browser")?;
    if !status.success() {
        bail!("the browser command exited unsuccessfully");
    }
    Ok(())
}
