import { defineConfig, type UserManifest } from "wxt";
import solid from "vite-plugin-solid";

function billingHostPermission() {
  const value = process.env.PUBLIC_API_BASE ?? "http://localhost:3000";
  try {
    return `${new URL(value).origin}/*`;
  } catch {
    return "http://localhost:3000/*";
  }
}

function supabaseHostPermission() {
  const value = process.env.PUBLIC_SUPABASE_URL;
  if (!value) return null;
  try {
    return `${new URL(value).origin}/*`;
  } catch {
    return null;
  }
}

const createManifest = (browser: string): UserManifest => {
  const manifest: UserManifest = {
    name: "Foltree Extension",
    short_name: "Foltree",
    description: "Cross-browser extension starter for Foltree projects.",
    permissions: ["storage"],
    host_permissions: [billingHostPermission(), supabaseHostPermission()].filter((value): value is string => Boolean(value)),
    action: {
      default_title: "Foltree Extension",
      default_popup: "popup.html",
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
    envPrefix: ["WXT_", "PUBLIC_"],
  }),
  manifest: ({ browser }) => createManifest(browser),
});
