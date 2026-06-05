import browser from "webextension-polyfill";

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(async ({ reason }) => {
    if (reason === "install") {
      await browser.storage.local.set({
        installedAt: new Date().toISOString(),
      });
    }
  });
});
