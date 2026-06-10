import { createResource, createSignal, Show } from "solid-js";
import browser from "webextension-polyfill";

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
      <header>
        <span class="mark" aria-hidden="true" />
        <div>
          <h1>Galaxy Extension</h1>
          <p>Cross-browser starter</p>
        </div>
      </header>

      <Show when={state()} fallback={<p class="muted">Loading...</p>}>
        {(current) => (
          <section>
            <div class="row">
              <span>Content script</span>
              <button type="button" onClick={toggleContentScript} disabled={saving()}>
                {current().contentScriptEnabled ? "Enabled" : "Disabled"}
              </button>
            </div>
            <p class="muted">
              {current().installedAt
                ? `Installed ${new Date(current().installedAt!).toLocaleDateString()}`
                : "Ready to customize"}
            </p>
          </section>
        )}
      </Show>

      <footer>
        <Show when={error()}><p class="error">{error()}</p></Show>
        <button type="button" class="secondary" onClick={() => void openOptions()}>
          Options
        </button>
      </footer>
    </main>
  );
}
