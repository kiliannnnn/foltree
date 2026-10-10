# Galaxy — Monorepo

Galaxy is a modern monorepo template and app collection used as the foundation for an example desktop/web/cli project. This README replaces the older, out-of-date document and focuses on practical developer workflows, workspace layout, and the many custom scripts included in this repository.

## Table of contents

- About
- Requirements
- Quick start
- Project layout
- App & package scripts (how to run/build/test)
- Root-level custom scripts (what they do and usage)
- `scripts/` utilities (detailed flags & examples)
- Deploying one app (Coolify / Railpack / Docker)
- Billing architecture (`BILLING.md`)
- Contributing & notes
- License

---

## About

This repository contains multiple apps and shared packages in a single workspace. The main goals are:

- Provide a cross-platform desktop GUI (Tauri + Solid) alongside a web frontend (SolidStart), browser extension starter, small server and CLI tooling.
- Share types and utilities between packages.
- Provide small helper scripts to automate common tasks (env syncing, icon manifest generation, i18n scanning, etc.).
- Keep billing provider credentials in the server while desktop, web, extension, and CLI clients share one provider-neutral contract. See [`BILLING.md`](BILLING.md).

This README documents the repository's structure and explains the custom scripts (usage + arguments) in detail so you can quickly get productive.

---

## Requirements

Minimum recommended tools (macOS notes included):

- Node.js >= 18 and npm (YMMV depending on workspace tools); use nvm or fnm to manage Node versions.
- Rust toolchain (required by Tauri): rustc >= 1.82
- Tauri prerequisites when building desktop apps (see https://tauri.app/start/prerequisites/)
- For Windows packaging: WiX Toolset (if building installers)
- Optional local database or Supabase project when running features that depend on it (see `.env` usage below)

---

## Quick start

This repository is a development template. To initialise a new project from this template, follow the steps below.

1) Clone the template repository:

```bash
git clone <template-repo-url> <project-folder>
cd <project-folder>
```

2) Run the setup script to make this repo independent and update a few important files; the script will commit changes and push the first commit to your new `origin` by default.

```bash
# make the script executable the first time
chmod +x scripts/setup-template.sh

# run the setup script (required params: --name and --origin)
./scripts/setup-template.sh --name <new-project-name> \
  --origin <your-new-repo-url>
```

`--name` must contain at least one lowercase ASCII letter (`a-z`). It may still
contain uppercase letters, spaces, and separators; the script derives a
lowercase package slug from it.

What the script does:
- Derives a package/binary slug, Rust crate identifier, and release env prefix from `--name`.
- Adds a read-only `template` remote (renames the cloned `origin` when present) so you can fetch upstream template commits.
- Adds your `origin` remote and sets the current branch to track `origin/<branch>`.
- Backs up `README.md`, `CHANGELOG.md`, and `AGENTS.md` to the repository-root files `./README.template.md`, `./CHANGELOG.template.md`, and `./AGENTS.template.md`.
- Replaces `README.md`, `CHANGELOG.md`, and `AGENTS.md` with minimal project-specific placeholders.
- Updates root package metadata and lock metadata, then resets the root version to `0.1.0`.
- Updates Tauri config, Tauri Rust package/lib names, the Rust terminal package/binary name, release artifact names, install/update env vars, and common app-facing labels.
- Commits local changes (if any) and pushes the current branch to `origin`, setting upstream.

After the script completes you can continue working and `git push` will default to your `origin` remote.

2. Copy or create a root `.env` containing any secret keys and configuration you want to use across workspaces.

3. Generate per-workspace `.env` files from the root `.env` (optional but recommended):

```bash
# creates .env files in workspaces that reference keys from root .env
npm run generate:env
# or directly
node scripts/sync-env.js
```

4. Run development mode for the parts you need:

- Web (light):
  - npm run dev:light
- Desktop (heavy - Tauri + Solid):
  - npm run dev:heavy
  - or: npm run tauri:dev -w heavy
- API server:
  - npm run dev:server
- Terminal CLI (dev mode):
  - npm run dev:run -w terminal
- Browser extension:
  - npm run dev:extension
  - npm run dev:firefox -w extension

Or run the combined dev flow configured in the root `package.json` (may spawn multiple processes):

To fetch and merge template changes later:

```bash
git fetch template
git merge template/main
```

Note: workspace-aware invocations use `-w <workspace>` when running from the repo root (npm v7+ workspaces).

---

## Project layout (short)

Top-level layout (relevant parts):

- apps/
  - heavy/    — Tauri desktop app (Solid + Tailwind + DaisyUI)
  - light/    — Web site (SolidStart)
  - extension/ — Browser extension template (WXT + Solid)
  - server/   — Fastify API (TypeScript)
  - terminal/ — Rust CLI template with update/uninstall lifecycle commands
- packages/
  - ui/         — Solid design system package (`@galaxy/ui`)
  - core/       — shared utilities and logic
  - types/      — shared TypeScript types
- scripts/     — helper scripts used by root npm scripts (see below)
- package.json — workspace root scripts and meta

---

## App & package scripts

Each app/package exposes convenient npm scripts inside its own `package.json`. Use `npm run <script> -w <workspace>` from the repo root or `npm run <script>` inside the package folder.

Examples and commonly used scripts:

- apps/heavy (Tauri desktop):
  - `npm run dev` — run vite dev server
  - `npm run build` — build frontend bundle via vite
  - `npm run tauri` — run tauri CLI
  - `npm run tauri:dev` — start Tauri dev (desktop dev flow)
  - `npm run tauri:dev:android` / `tauri:dev:ios` — dev builds for mobile platforms (requires extra setup)

- apps/light (SolidStart frontend):
  - `npm run dev` — start the Vite dev server
  - `npm run build` — build the SolidStart site
  - `npm run preview` — preview the built site

- apps/server (API):
  - `npm run dev` — run `ts-node` to start the server in dev
  - `npm run build` — compile TypeScript to `dist`

- apps/terminal (CLI):
  - `npm run dev:run` — run the Rust CLI through Cargo
  - `npm run build` — build the release CLI binary with Cargo
  - `npm run pkgmac|pkgwin|pkglinux` — run the cross-platform CLI artifact builder
  - Runtime commands exposed by default: `billing`, `update`, `uninstall`, `help`, `--version`

- apps/extension (browser extension):
  - `npm run dev` — run WXT dev mode for Chrome
  - `npm run dev:chrome|dev:firefox|dev:edge|dev:safari` — run WXT dev mode for a specific browser target
  - `npm run build:chrome|build:firefox|build:edge|build:safari` — build the default browser-family outputs
  - `npm run build:all` — build Chromium, Firefox, Edge, and Safari targets
  - `npm run zip:*` — create store-ready archives for a target

- packages/ui, packages/core, packages/types
  - `npm run build` — build or compile the package
  - `npm run build:watch` (when present) — start watch mode

You can open each package's `package.json` for the full list of local scripts.

---

## Root-level scripts (detailed)

The root `package.json` contains many composite scripts that orchestrate workspace tasks. Here are the important ones and how to use them.

Note on workspace flags: The root uses npm workspace flags (`-w <workspace>`). From the repo root you may run commands like `npm run build -w heavy` to run the `build` script of the `heavy` workspace.

- `npm run build`
  - Purpose: Full repo build pipeline. It runs `scripts/sync-env.js`, then builds packages in the correct order and runs the tailwind/icon generation helpers.
  - Behavior: Runs `build` for `types`, generates tailwind classes, builds `core`, generates icons manifest, then builds `components`, `terminal`, `extension`, `server`, `heavy`, and `light`.
  - Use when: preparing artifacts for packaging or release.

- `npm run build:apps` and `npm run build:packages`
  - Purpose: Split build into apps-only or packages-only.
  - Use when you only changed apps (fast) or only packages.

- `npm run build:app -- <workspace...> [--dry-run]`
  - Purpose: Build one deployable app and only the workspaces beneath it, in dependency order. See [Deploying one app](#deploying-one-app-coolify--railpack--docker).

- `npm run start:server` and `npm run start:light`
  - Purpose: Start the built API (`apps/server/dist/index.js`) or the built website (`apps/light/.output/server/index.mjs`).

- `npm run clean`
  - Purpose: Remove dist artifacts across packages/apps using `rimraf`.

- Packaging helpers: `pkgmac`, `pkgwin`, `pkglinux`, `pkgandroid`, `pkgios`
  - These scripts combine steps: build the Rust CLI artifact in `terminal` and then run `tauri build -w heavy` or platform-specific tauri builds.
  - Use carefully — building native packages depends on platform tooling (Rust, Android SDK, Xcode, WiX, etc.).

- `npm run dev` (root)
  - Purpose: convenience composite for development. It runs server dev, Tauri dev for heavy, and `light` dev (if configured).
  - Note: depending on how you run it, this may spawn multiple processes. You may prefer to run each app individually.

- Shortcuts: `dev:server`, `dev:heavy`, `dev:light`, `dev:terminal`, `dev:extension`
  - Each runs the corresponding workspace's dev script.

- `npm run scan-translations` — wrapper for `scripts/scan-translations.js`.
  - See the `scripts/` section below for detailed flags.

- Generator shortcuts:
  - `npm run generate:env` — run `scripts/sync-env.js` (creates per-workspace `.env` files)
  - `npm run icons` — regenerates icons for light, heavy, and extension from `assets/icon.svg`
  - `npm run icons:light` / `icons:heavy` / `icons:extension` — regenerates one app's icons
  - `npm run icons:components` — runs `scripts/generate-component-icons.js` for shared UI icons
  - `npm run generate:icons` — compatibility alias for `npm run icons:components`

- Release helpers: `release:major`, `release:minor`, `release:patch`
  - Uses `standard-version` to bump and tag releases.
  - The terminal updater/installer expects GitHub release artifacts named `<binary>-macos-amd64`, `<binary>-macos-arm64`, `<binary>-linux-amd64`, `<binary>-win-amd64.exe`, plus `checksums.txt`.
  - Set `<PROJECT>_RELEASE_REPO=owner/repo` before using the generated installer or CLI `update` command. The exact prefix is derived from the project name by `scripts/setup-template.sh`.

- `npm run build:extension`
  - Purpose: Build the WXT browser extension for Chromium, Firefox/Gecko, Edge, and Safari targets.
  - Output: WXT writes generated manifests and bundles under `apps/extension/dist/extension`.
  - Loading locally: use `apps/extension/dist/extension/chrome-mv3` as an unpacked extension in Chromium browsers such as Chrome, Arc, Brave, and Chromium. Use `firefox-mv3` for Firefox temporary add-ons. Safari output still requires Safari’s platform-specific wrapping/signing flow before distribution.
  - Production: run `npm run zip:chrome -w extension`, `npm run zip:firefox -w extension`, `npm run zip:edge -w extension`, or `npm run zip:safari -w extension` to create upload archives. Chrome/Arc/Chromium-compatible builds use the Chromium ZIP; Edge can usually use the Chromium code path, but `npm run zip:edge -w extension` is available for an Edge Add-ons-specific package.

### Browser extension workflow

Development has two useful paths:

- Fast WXT runner: `npm run dev:extension` starts WXT dev mode for the Chromium target and opens a browser with the extension installed. Use `npm run dev:firefox -w extension` for Firefox. To make WXT open Arc, create a local `apps/extension/web-ext.config.ts` and point the Chromium binary to Arc; keep that file uncommitted because the path is machine-specific.
- Manual unpacked loading: run `npm run build:chrome -w extension`, then load `apps/extension/dist/extension/chrome-mv3` in Arc/Chrome/Brave/Chromium. The selected folder must contain the generated `manifest.json`.

Production is ZIP-based:

- Chromium family: `npm run zip:chrome -w extension`
- Firefox/Gecko: `npm run zip:firefox -w extension`
- Safari: `npm run zip:safari -w extension`
- Default multi-target package: `npm run zip:all -w extension`

The generated ZIPs are the artifacts to upload to browser stores or hand to a release pipeline. First-time store listings, review metadata, signing, and Safari app wrapping are still platform-specific steps outside WXT's normal build output.

---

## scripts/ utilities (detailed)

The `scripts/` folder contains several handy node scripts. Below each one is documented with usage, arguments, and examples.

### 1) sync-env.js (alias: `npm run generate:env`)

What it does
- Reads root `.env` and scans workspace code to determine which env keys are referenced in each workspace.
- Writes a minimal `.env` file into each workspace directory containing only the keys used there (or values guessed from `.env.example`).

Why
- Keeps secrets in the root and allows each workspace to get only the keys it needs (developer convenience).

Usage
- Default: `node scripts/sync-env.js` or `npm run generate:env`
- Flags: `--use-root` — force using root `.env` keys instead of `.env.example` when available.

Notes
- Skips `node_modules`, `dist`, `.git`. Only writes `.env` when keys are detected.
- If root `.env` is missing the script exits with an error.

Example
```bash
# generate per-workspace .env from root .env
npm run generate:env
# force using root values even if workspace has .env.example
node scripts/sync-env.js --use-root
```

---

### 2) generate-app-icons.js (aliases: `npm run icons` and `npm run icons:<app>`)

What it does
- Uses `assets/icon.svg` as the canonical application icon.
- Generates RealFaviconGenerator assets for `apps/light`.
- Runs Tauri's icon generator for `apps/heavy`.
- Generates WXT-discoverable PNGs in `apps/extension/public`; normal WXT builds copy them and add them to each browser manifest.

Usage
```bash
npm run icons
npm run icons:light
npm run icons:heavy
npm run icons:extension
```

Web-specific settings such as app name, background color, and icon treatment
live in `assets/favicon-settings.json`.

---

### 3) generate-component-icons.js (alias: `npm run icons:components`)

What it does
- Walks `packages/ui/src/icons` and generates an `index.ts` manifest and, optionally, TSX icon components extracted from SVGs.

Usage & flags
- Basic: `node scripts/generate-component-icons.js` or `npm run icons:components`
- Flags:
  - `--direction=(tsx-from-svg|svg-from-tsx|both)` — control whether to generate TSX components from SVGs (default `tsx-from-svg`), extract SVG from existing TSX components (`svg-from-tsx`), or do both.
  - `--names=comma,separated,list` — process only named icons (useful for incremental or CI runs).

Examples
```bash
# default: generate TSX components from SVGs and write icons manifest
npm run icons:components
# only generate svg files from existing tsx components
node scripts/generate-component-icons.js --direction=svg-from-tsx
# only process a subset of icons
node scripts/generate-component-icons.js --names=galaxy-star,profile
```

Notes
- The script tries to be robust with nested directories and will merge SVG/tsx sources where appropriate.

---

### 4) scan-translations.js (detailed: used for i18n maintenance)

What it does
- Scans translation files and source code to report:
  - unused translation keys
  - duplicated translation values
  - missing keys per locale
  - generates a JSON and an HTML report under `scripts/output`

Usage
- Example: `node scripts/scan-translations.js --translations apps/heavy/src/i18n --src apps --src packages --open --vscode`

Flags (most important)
- `--translations <path>` or positional: path(s) to translation folders/files
- `--src <path>`: source directories to scan for usages (can be repeated)
- `--open`: attempt to open generated HTML report after run
- `--vscode`: render VS Code file links in the HTML report
- `--no-prefix` / `--prefix`: toggle the heuristic that treats prefix usage as evidence of usage
- `--summary`: print a compact summary
- `--fail-unused <n>` / `--fail-duplicates <n>` / `--fail-missing <n>`: CI thresholds (exit non-zero if exceeded)
- `--ci`: set some sane default thresholds for CI runs when none provided
- `--out <file>`: specify output path for the JSON (and HTML)

Notes
- The script attempts to parse JS/TS translation modules, falls back to heuristics when necessary, and can work without additional dependencies (Babel parser used if available for better AST matching).

---

## Deploying one app (Coolify / Railpack / Docker)

A deploy container wants one app, not the whole repo. The root `npm run build` is
wrong there for two reasons: it builds the Rust CLI (`apps/terminal`), and a Node
image has no cargo; and it starts with `sync-env.js`, which exits 1 without a root
`.env` — and on a host there never is one, because the environment comes from the
platform.

`scripts/build-app.js` resolves the requested app's dependency chain from every
workspace's `package.json` and builds only that:

```bash
npm run build:app -- server --dry-run   # types → server
npm run build:app -- light  --dry-run   # @galaxy/ui → types → core → light
npm run build:app -- light              # build it for real
```

- The order is **derived, not hard-coded**. A new deployable app needs no change to
  the script: declare its workspace dependencies (`"core": "*"`, `"types": "*"`, …)
  in its own `package.json` and it falls out of the graph. An undeclared dependency
  is a bug in that manifest — `core` imports `types`, so it declares it.
- For each workspace it prefers a root `build:<dir>` script when one exists, else
  `npm run build -w <package>`. That is how `@galaxy/ui` gets the icon codegen.
  Add a root `build:<dir>` only if an app's build needs more than its own `build`.
- `sync-env.js` runs **only when a root `.env` exists** — a local convenience, a
  silent no-op on a host. Workspaces with no `build` script are skipped.

**Railpack (Coolify's default build pack).** The root `Cargo.toml` makes Railpack
detect a Rust project and run `cargo build`, which fails on missing system headers
(`libdbus-sys`). `railpack.json` pins the Node provider. Build context stays the
repo root for every service — npm workspaces resolve through the root lockfile, so
a base directory of `apps/server` cannot install anything. Set per service:

```
# API
RAILPACK_BUILD_CMD=npm run build:app -- server
RAILPACK_START_CMD=npm run start:server

# website
RAILPACK_BUILD_CMD=npm run build:app -- light
RAILPACK_START_CMD=npm run start:light
HOST=0.0.0.0
```

Set the start command explicitly: a guessed one is how a platform ends up looking
for some other framework's output path. `HOST=0.0.0.0` because Nitro otherwise
binds loopback inside the container and the proxy cannot reach it; `apps/server`
already binds `process.env.HOST ?? '0.0.0.0'` for the same reason.

**Docker.** The same two commands work in a Dockerfile: `npm ci`, then
`npm run build:app -- <app>`, then `npm run start:<app>`. Keep the build context at
the repo root, and a `.dockerignore` that excludes `node_modules`, `target/` and
`.env`.

---

## Examples & common workflows

- Run only the web site locally:

```bash
npm run dev -w light
# or from inside apps/light
cd apps/light
npm install
npm run dev
```

- Run Tauri desktop app (heavy) development flow:

```bash
npm run dev:heavy
# or (explicit)
npm run tauri:dev -w heavy
```

- Build everything for release (may take a while):

```bash
npm run build
```

- Quickly rebuild only packages that changed (faster):

```bash
npm run build:packages
```

- Regenerate icon components after adding UI icons:

```bash
npm run icons:components
```

- Scan translations and open HTML report:

```bash
npm run scan-translations -- --open --vscode
# or the more explicit form
node scripts/scan-translations.js --translations apps/heavy/src/i18n --src apps --src packages --open --vscode
```

---

## Contributing notes

- Keep commits small and focused; run `npm run build` locally for changes touching multiple packages.
- Tailwind scans shared UI sources through `@source` directives in app CSS files. If shared class usage moves outside the current roots, update those CSS sources.
- For UI icons, add SVGs under `packages/ui/src/icons/svg` (or follow existing folder conventions) and run `npm run icons:components`.
- If you update translations, run `node scripts/scan-translations.js` to inspect unused/missing keys.

---

## Troubleshooting

- If `npm run dev` fails with Tauri/build errors, ensure Rust toolchain, Tauri prerequisites, and correct platform toolchains (Xcode/Android SDK/WiX) are installed.
- If an app cannot find environment variables, ensure you created a root `.env` and ran `npm run generate:env` (or `node scripts/sync-env.js`).

---

## License

MIT
