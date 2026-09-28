<!-- AI agent instructions for contributors -->
# Agent Instructions — Galaxy monorepo

Purpose: give an AI coding assistant the exact, actionable knowledge it needs to be productive in this repository.

- Big picture: this is a Node.js monorepo (npm workspaces) with Rust workspaces for native apps/tooling. It builds a Tauri desktop app (`apps/heavy`), a SolidStart web site (`apps/light`), a WXT browser extension (`apps/extension`), a small API/server (`apps/server`) and a Rust CLI template (`apps/terminal`). Shared TS code lives in `packages/*` (`core`, `components`, `types`). The root `package.json` orchestrates multi-workspace builds and helper scripts.

- Use these anchors when reasoning or making changes:
  - `package.json` (repo root): composite build/dev scripts and workspace orchestration.
  - `scripts/` folder: `sync-env.js`, `generate-component-icons.js`, `generate-app-icons.js`, `scan-translations.js` — these are side-effectful helpers the repo relies on.
  - `apps/heavy`: Tauri + Solid + Vite. Look at `apps/heavy/src-tauri/tauri.conf.json` and `apps/heavy/src-tauri/` for native integration and Rust build steps.
  - `apps/light`: SolidStart and the Supabase auth flows (`apps/light/src/middleware.ts`, `packages/core/src/supabase.ts`).
  - `apps/extension`: WXT + Solid browser extension. Look at `apps/extension/wxt.config.ts` and `apps/extension/entrypoints/*` for manifest and extension surfaces.
  - `apps/terminal`: Rust CLI template. Look at `apps/terminal/src/cli.rs`, `apps/terminal/src/commands/billing.rs`, `apps/terminal/src/commands/update.rs`, `apps/terminal/Cargo.toml`, `scripts/build-cli.sh`, and `scripts/install-cli.sh`.
  - `packages/core`, `packages/ui`, `packages/types`: compiled/shared artifacts used across apps. `packages/ui` is the Solid design system package published internally as `@galaxy/ui`; `packages/core` contains `vitest` tests in `packages/core/tests`.

- Common developer flows (explicit commands):
  - Install dependencies: `npm install` at repo root (workspaces). Use `-w <workspace>` to run workspace-specific scripts from root.
  - Dev web (light): `npm run dev -w light` or from `apps/light`: `npm run dev`.
  - Dev desktop (heavy / Tauri): `npm run dev:heavy` or `npm run tauri:dev -w heavy`.
  - Dev server: `npm run dev:server`.
  - Dev terminal CLI: `npm run dev:terminal` or `npm run dev:run -w terminal`.
  - Dev extension: `npm run dev:extension` or browser-specific scripts like `npm run dev:chromium -w extension` and `npm run dev:firefox -w extension`.
  - Deploy build of a single app: `npm run build:app -- <workspace>` (`--dry-run` prints the chain). Derives the order from workspace manifests, skips cargo, and runs `sync-env.js` only if a root `.env` exists. Use it for Coolify/Railpack/Docker; see README "Deploying one app".
  - Full repo build: `npm run build` (runs `scripts/sync-env.js`, builds `types`, then builds `core/ui/terminal/extension/server/heavy/light`).
  - Generate per-workspace env files: `npm run generate:env` (runs `scripts/sync-env.js`). Important before running apps that expect `.env`.
  - Regenerate app icons: `npm run icons` (all faced apps), or target one app with `npm run icons:light`, `npm run icons:heavy`, or `npm run icons:extension`.
  - Regenerate the shared SVG icon manifest & components: `npm run icons:components` (`scripts/generate-component-icons.js`). `npm run generate:icons` remains as a compatibility alias.
  - Scan translations / i18n reports: `npm run scan-translations -- --open --vscode`.
  - Test Rust terminal: `cargo test -p galaxy` before setup, or `cargo test -p <project-slug>` after setup.
  - Build browser extension: `npm run build:extension` or a target-specific command like `npm run build:chromium -w extension`.

- Project-specific conventions and patterns:
  - Workspace-aware commands: prefer `npm run <script> -w <workspace>` when invoking from repo root to ensure the correct working directory and package context.
  - Env handling: the canonical flow is a root `.env` + `npm run generate:env` to create minimal `.env` files per workspace. Do not assume a workspace has a complete `.env` unless generated.
  - Tailwind source scanning: app-level CSS files declare shared scan roots with Tailwind `@source` directives, such as `packages/ui/src` and `packages/ui/dist`. Add new shared Tailwind usage under those scanned roots or update the app CSS sources.
  - App icons: `assets/icon.svg` is the canonical source. Web favicon settings live in `assets/favicon-settings.json`. Extension PNGs are generated into `apps/extension/public` for WXT auto-discovery. Run `npm run icons` or an app-specific `icons:*` command after changing either file.
  - UI icons: SVG sources live under `packages/ui/src/icons`. Add SVGs there and run `npm run icons:components` so the manifest and TSX components stay in sync.
  - i18n: translations live under `apps/*/src/i18n`. Use `scripts/scan-translations.js` to detect missing/unused keys and produce reports in `scripts/output`.
  - Template setup: `scripts/setup-template.sh --name <project-name> --origin <repo-url>` requires at least one lowercase ASCII letter in the project name, then derives a package slug, Rust crate identifier, and release env prefix. It renames common `Galaxy`/`galaxy` occurrences across package metadata, Tauri config, Rust crates, the terminal binary/artifacts, release scripts, app labels, README, CHANGELOG, and AGENTS.
  - Billing: shared request/response types live in `packages/types/src/billing.ts`. Provider credentials, Polar SDK usage, checkout validation, portal sessions, and webhooks live in `apps/server/src/billing` and `apps/server/src/routes/billing.ts`. Heavy, terminal, extension, and future light implementations should consume the provider-neutral server API instead of importing a provider SDK.
  - Terminal release lifecycle: the Rust CLI keeps `billing`, `update`, and `uninstall` by default. `update` and `scripts/install-cli.sh` require `<PROJECT>_RELEASE_REPO=owner/repo`; artifact names are generated from the project slug.
  - Extension manifests: WXT generates `manifest.json` per target under `apps/extension/dist/extension`. Keep requested permissions narrow, use `permissions: ["storage"]` by default, and add host permissions only for features that require them.

- Code and architecture cues to reference in PRs or patches:
  - For auth flows and env-sensitive code: `packages/core/src/supabase.ts`, `apps/light/src/middleware.ts`, and `apps/heavy/src-tauri/*` (native hooks).
  - Shared types: `packages/types/src` — prefer adding or updating types here when changing data models used across workspaces.
  - UI components: `packages/ui/src/components` and icons under `packages/ui/src/icons`.
  - Server entry: `apps/server/src/index.ts` (start here for API changes).
  - Terminal entry: `apps/terminal/src/cli.rs`; lifecycle command implementations live under `apps/terminal/src/commands`.
  - Extension entrypoints: `apps/extension/entrypoints/background.ts`, `content.ts`, `popup`, and `options`.

- Tests & verification:
  - `packages/core` uses `vitest` (`npm run test` in that package). Run package-local tests with `npm run test -w core` from root.
  - `apps/terminal` uses Cargo tests/builds. Run `cargo test -p galaxy`, `cargo build --release -p galaxy`, and `npm run build -w terminal` before setup. After setup, replace `galaxy` with the generated package slug.
  - `apps/extension` uses WXT builds. Run `npm run build -w extension`, `npm run build:firefox -w extension`, and `npm run build:extension` for the default Chromium, Firefox, and Safari targets.
  - No global `test` script at root: inspect each workspace/package for its own test targets.

- Safety & expectations for AI edits:
  - Prefer small, focused changes limited to a single package/app unless the change explicitly needs workspace-wide edits (e.g., a type change in `packages/types`).
  - If modifying build scripts or `scripts/*`, ensure to preserve flags used by the root `build` sequence (`sync-env`, tailwind/classes, icons manifest generation).
  - If modifying `scripts/setup-template.sh`, check that renamed projects still build with npm workspace scripts and Cargo package names. Avoid broad text replacement that renames the `galaxy` icon key unless the icon manifest is regenerated.
  - Avoid making unverifiable assumptions about external toolchains (Rust, Android SDK, Xcode). When a change touches native packaging, add comments/instructions for manual verification.

- Example quick fixes (what to do and where):
  - Missing env variable used by `apps/light`: add to `packages/types` and update `.env.example` at repo root, then run `npm run generate:env`.
  - New shared React/Solid/TS type: add to `packages/types/src`, run `npm run build -w types`, and update consumers via import paths like `import { Foo } from 'types'`.
  - New UI icon: add `my-icon.svg` into `packages/ui/src/icons/svg/`, run `npm run icons:components`, and import the generated icon from `@galaxy/ui`.
  - New terminal command: add a Rust module under `apps/terminal/src/commands`, expose it in `commands/mod.rs`, wire it through `apps/terminal/src/cli.rs`, then run `cargo test -p galaxy` and `npm run build -w terminal`.

If anything here is unclear or you'd like more examples (e.g., the exact Vite/Tauri dev sequence or how tests are organized across packages), tell me which area to expand and I'll iterate.
