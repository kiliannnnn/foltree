import { defineConfig } from "vite";
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  envPrefix: ['VITE_', 'PUBLIC_'],
  // SolidStart's dev error viewer imports trace-mapping, whose ESM build default-imports
  // the UMD-only `@jridgewell/resolve-uri`. @solidjs/start is not pre-bundled, so
  // pre-bundle this one dependency or the browser fails to load it.
  optimizeDeps: { include: ["@jridgewell/trace-mapping"] },
  // The workspace UI packages ship JSX (`.jsx` files) and extensionless
  // imports, so they must go through Vite's SSR transform. Left external, the
  // dev server hands them to Node's own loader and page renders hang.
  ssr: { noExternal: ["@galaxy/ui", "workbench"] },
  plugins: [
    solidStart({ middleware: "./src/middleware.ts" }),
    tailwindcss(),
    nitro()
  ]
});
