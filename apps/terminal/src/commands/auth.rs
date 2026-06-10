use std::{
    env,
    io::{self, Write},
};

use anyhow::{Context, Result, bail};
use keyring::Entry;
use reqwest::Client;
use serde::{Deserialize, Serialize};

const SERVICE: &str = "galaxy";
const ACCOUNT: &str = "supabase-session";
const SUPABASE_URL_ENV: &str = "GALAXY_SUPABASE_URL";
const SUPABASE_ANON_KEY_ENV: &str = "GALAXY_SUPABASE_ANON_KEY";
const ACCESS_TOKEN_ENV: &str = "GALAXY_ACCESS_TOKEN";

#[derive(Clone, Deserialize, Serialize)]
pub struct StoredSession {
    pub access_token: String,
    pub refresh_token: String,
    pub user: SupabaseUser,
}

#[derive(Clone, Deserialize, Serialize)]
pub struct SupabaseUser {
    pub id: String,
    pub email: Option<String>,
}

fn credentials() -> Result<(String, String)> {
    let url = env::var(SUPABASE_URL_ENV)
        .or_else(|_| env::var("SUPABASE_URL"))
        .context("set GALAXY_SUPABASE_URL")?;
    let key = env::var(SUPABASE_ANON_KEY_ENV)
        .or_else(|_| env::var("SUPABASE_ANON_KEY"))
        .context("set GALAXY_SUPABASE_ANON_KEY")?;
    Ok((url.trim_end_matches('/').to_string(), key))
}

fn entry() -> Result<Entry> {
    Entry::new(SERVICE, ACCOUNT).context("failed to access the OS credential store")
}

fn save(session: &StoredSession) -> Result<()> {
    entry()?
        .set_password(&serde_json::to_string(session)?)
        .context("failed to save the Supabase session in the OS credential store")
}

fn load() -> Result<Option<StoredSession>> {
    match entry()?.get_password() {
        Ok(value) => Ok(Some(
            serde_json::from_str(&value).context("stored session is invalid")?,
        )),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(error) => Err(error).context("failed to read the OS credential store"),
    }
}

pub async fn login(email_arg: Option<String>) -> Result<()> {
    let email = match email_arg {
        Some(value) => value,
        None => {
            print!("Email: ");
            io::stdout().flush()?;
            let mut value = String::new();
            io::stdin().read_line(&mut value)?;
            value.trim().to_string()
        }
    };
    let password = rpassword::prompt_password("Password: ")?;
    let (url, key) = credentials()?;
    let response = Client::new()
        .post(format!("{url}/auth/v1/token?grant_type=password"))
        .header("apikey", &key)
        .json(&serde_json::json!({ "email": email, "password": password }))
        .send()
        .await
        .context("failed to contact Supabase")?;
    if !response.status().is_success() {
        bail!(
            "sign in failed: {}",
            response.text().await.unwrap_or_default()
        );
    }
    let session = response
        .json::<StoredSession>()
        .await
        .context("invalid Supabase login response")?;
    save(&session)?;
    println!(
        "Signed in as {}.",
        session.user.email.as_deref().unwrap_or(&session.user.id)
    );
    Ok(())
}

async fn refresh(mut session: StoredSession) -> Result<StoredSession> {
    let (url, key) = credentials()?;
    let response = Client::new()
        .post(format!("{url}/auth/v1/token?grant_type=refresh_token"))
        .header("apikey", key)
        .json(&serde_json::json!({ "refresh_token": session.refresh_token }))
        .send()
        .await
        .context("failed to refresh the Supabase session")?;
    if !response.status().is_success() {
        bail!("stored session has expired; run `galaxy auth login`");
    }
    session = response
        .json()
        .await
        .context("invalid Supabase refresh response")?;
    save(&session)?;
    Ok(session)
}

pub async fn access_token(override_token: Option<String>) -> Result<String> {
    if let Some(token) = override_token.or_else(|| env::var(ACCESS_TOKEN_ENV).ok()) {
        return Ok(token);
    }
    let session = load()?.context("not signed in; run `galaxy auth login` or provide --token")?;
    Ok(refresh(session).await?.access_token)
}

pub async fn status() -> Result<()> {
    match load()? {
        Some(session) => {
            let session = refresh(session).await?;
            println!(
                "Signed in as {} ({}).",
                session.user.email.as_deref().unwrap_or("unknown"),
                session.user.id
            );
        }
        None => println!("Not signed in."),
    }
    Ok(())
}

pub async fn logout() -> Result<()> {
    match entry()?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => {
            println!("Signed out.");
            Ok(())
        }
        Err(error) => Err(error).context("failed to remove the stored session"),
    }
}
