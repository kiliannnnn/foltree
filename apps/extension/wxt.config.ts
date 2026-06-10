import { defineConfig, type UserManifest } from "wxt";
import solid from "vite-plugin-solid";

function billingHostPermission() {
  const value = process.env.WXT_PUBLIC_API_BASE ?? "http://localhost:3000";
  try {
    return `${new URL(value).origin}/*`;
  } catch {
    return "http://localhost:3000/*";
  }
}

function supabaseHostPermission() {
  const value = process.env.WXT_PUBLIC_SUPABASE_URL;
  if (!value) return null;
  try {
    return `${new URL(value).origin}/*`;
  } catch {
    return null;
  }
}

const createManifest = (browser: string): UserManifest => {
  const manifest: UserManifest = {
    name: "Galaxy Extension",
    short_name: "Galaxy",
    description: "Cross-browser extension starter for Galaxy projects.",
    permissions: ["storage"],
    host_permissions: [billingHostPermission(), supabaseHostPermission()].filter((value): value is string => Boolean(value)),
    action: {
      default_title: "Galaxy Extension",
      default_popup: "popup.html",
    },
    options_ui: {
      page: "options.html",
      open_in_tab: true,
    },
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
