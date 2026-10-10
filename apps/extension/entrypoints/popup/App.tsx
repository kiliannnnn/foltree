import { createResource, createSignal, Show } from "solid-js";
import browser from "webextension-polyfill";
import { Alert, Button, Card, Icon, Switch, ThemeToggle } from "@galaxy/ui";

type PopupState = {
  contentScriptEnabled: boolean;
  installedAt?: string;
};

async function loadState(): Promise<PopupState> {
  const state = await browser.storage.local.get({
    contentScriptEnabled: true,
    installedAt: "",
  });

  return {
    contentScriptEnabled: Boolean(state.contentScriptEnabled),
    installedAt: String(state.installedAt || ""),
  };
}

export default function App() {
  const [state, { refetch }] = createResource(loadState);
  const [saving, setSaving] = createSignal(false);
  const [error, setError] = createSignal("");

  const toggleContentScript = async () => {
    const current = state()?.contentScriptEnabled ?? true;
    setSaving(true);
    await browser.storage.local.set({ contentScriptEnabled: !current });
    await refetch();
    setSaving(false);
  };

  const openOptions = async () => {
    setError("");
    try {
      await browser.tabs.create({ url: browser.runtime.getURL("options.html") });
      window.close();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not open extension options.");
    }
  };

  return (
    <main class="popup">
      <header class="popup-head">
        <span class="popup-mark" aria-hidden="true">
          <Icon name="galaxy" class="w-7 h-7" />
        </span>
        <div class="popup-title">
          <h1>Foltree Extension</h1>
          <p>Cross-browser starter</p>
        </div>
        <ThemeToggle size="sm" />
      </header>

      <Show when={state()} fallback={<p class="popup-muted">Loading…</p>}>
        {(current) => (
          <Card padding="md" elevation="sm">
            <div class="popup-row">
              <div>
                <div class="popup-row-label">Content script</div>
                <div class="popup-muted">
                  {current().contentScriptEnabled ? "Running on pages" : "Paused"}
                </div>
              </div>
              <Switch
                checked={current().contentScriptEnabled}
                disabled={saving()}
                onChange={toggleContentScript}
              />
            </div>
            <p class="popup-muted popup-foot">
              {current().installedAt
                ? `Installed ${new Date(current().installedAt!).toLocaleDateString()}`
                : "Ready to customize"}
            </p>
          </Card>
        )}
      </Show>

      <Show when={error()}>
        <Alert variant="danger">{error()}</Alert>
      </Show>

      <Button variant="secondary" fullWidth onClick={() => void openOptions()}>
        Options
      </Button>
    </main>
  );
}
