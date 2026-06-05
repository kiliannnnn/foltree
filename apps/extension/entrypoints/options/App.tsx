import { createResource, createSignal, Show } from "solid-js";
import browser from "webextension-polyfill";

async function loadEnabled() {
  const { contentScriptEnabled } = await browser.storage.local.get({
    contentScriptEnabled: true,
  });
  return Boolean(contentScriptEnabled);
}

export default function App() {
  const [enabled, { refetch }] = createResource(loadEnabled);
  const [saving, setSaving] = createSignal(false);

  const saveEnabled = async (value: boolean) => {
    setSaving(true);
    await browser.storage.local.set({ contentScriptEnabled: value });
    await refetch();
    setSaving(false);
  };

  return (
    <main class="options">
      <header>
        <h1>Galaxy Extension Options</h1>
        <p>Starter settings stored with the WebExtension storage API.</p>
      </header>

      <Show when={enabled() !== undefined} fallback={<p>Loading...</p>}>
        <label class="setting">
          <span>
            <strong>Enable content script marker</strong>
            <small>Writes a data attribute on matching pages.</small>
          </span>
          <input
            type="checkbox"
            checked={enabled()}
            disabled={saving()}
            onChange={(event) => saveEnabled(event.currentTarget.checked)}
          />
        </label>
      </Show>
    </main>
  );
}
