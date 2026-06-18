import { defineConfig } from "vite";
import { nitroV2Plugin as nitro } from "@solidjs/vite-plugin-nitro-2";
import { solidStart } from "@solidjs/start/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  envPrefix: ['VITE_', 'PUBLIC_'],
  plugins: [
    solidStart({ middleware: "./src/middleware.ts" }),
    tailwindcss(),
    nitro()
  ]
});
