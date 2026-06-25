use std::io::IsTerminal;
use std::sync::OnceLock;

/// Process-wide configuration resolved once from the global CLI flags. Lets any
/// command, renderer, the menu and the dashboard read shared preferences
/// (output mode, API base, auth override) without threading them through calls.
struct Config {
    json: bool,
    color: bool,
    api_base: Option<String>,
    token: Option<String>,
}

static CONFIG: OnceLock<Config> = OnceLock::new();
static FALLBACK: Config = Config {
    json: false,
    color: false,
    api_base: None,
    token: None,
};

/// Zero-sized accessor for the global [`Config`].
pub struct OutputCtx;

impl OutputCtx {
    /// Resolve from the parsed global flags. Color is enabled only when the user
    /// did not opt out, `NO_COLOR` is unset, we are not emitting JSON, and stdout
    /// is a real terminal — so piped/redirected output stays clean.
    pub fn init(json: bool, no_color: bool, api_base: Option<String>, token: Option<String>) {
        let color = !json
            && !no_color
            && std::env::var_os("NO_COLOR").is_none()
            && std::io::stdout().is_terminal();
        let _ = CONFIG.set(Config { json, color, api_base, token });
    }

    fn get() -> &'static Config {
        CONFIG.get().unwrap_or(&FALLBACK)
    }

    pub fn json() -> bool {
        Self::get().json
    }

    pub fn color() -> bool {
        Self::get().color
    }

    /// Explicit `--api-base` override, if provided.
    pub fn api_base() -> Option<String> {
        Self::get().api_base.clone()
    }

    /// Explicit `--token` override, if provided.
    pub fn token() -> Option<String> {
        Self::get().token.clone()
    }

    /// Safe to show interactive prompts / menus / open a browser: not in JSON
    /// mode and both stdin and stdout are TTYs (so scripts and pipes never block
    /// or get surprised by a browser launch).
    pub fn interactive() -> bool {
        !Self::get().json && std::io::stdin().is_terminal() && std::io::stdout().is_terminal()
    }
}
