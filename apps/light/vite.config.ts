import { defineConfig } from "vite";
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  envPrefix: ['VITE_', 'PUBLIC_'],
  plugins: [
    solidStart({ middleware: "./src/middleware.ts" }),
    tailwindcss(),
    nitro()
  ]
});
