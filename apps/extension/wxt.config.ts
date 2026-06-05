import { defineConfig, type UserManifest } from "wxt";
import solid from "vite-plugin-solid";

const createManifest = (browser: string): UserManifest => {
  const manifest: UserManifest = {
    name: "Galaxy Extension",
    short_name: "Galaxy",
    description: "Cross-browser extension starter for Galaxy projects.",
    permissions: ["storage"],
    host_permissions: [],
    action: {
      default_title: "Galaxy Extension",
      default_popup: "popup.html",
    },
    options_ui: {
      page: "options.html",
      open_in_tab: true,
    },
    // Add host permissions only when a feature needs them, for example:
    // host_permissions: ["https://example.com/*"],
  };

  if (browser === "firefox") {
    manifest.browser_specific_settings = {
      gecko: {
        data_collection_permissions: {
          required: ["none"],
        },
      },
    };
  }

  return manifest;
};

export default defineConfig({
  manifestVersion: 3,
  outDir: ".output",
  vite: () => ({
    plugins: [solid()],
  }),
  manifest: ({ browser }) => createManifest(browser),
});
