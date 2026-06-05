import browser from "webextension-polyfill";

export default defineContentScript({
  matches: ["https://example.com/*"],
  runAt: "document_idle",
  async main() {
    const { contentScriptEnabled } = await browser.storage.local.get({
      contentScriptEnabled: true,
    });

    if (!contentScriptEnabled) return;

    document.documentElement.dataset.galaxyExtension = "ready";
  },
});
