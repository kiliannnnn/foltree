# Agent Instructions — Foltree

- Always work directly on the main branch of this repository. In this repo
  that is `master` (the remote's default branch; there is no `main`).
- Commit and push to it directly; do not create feature branches or PRs
  unless explicitly asked.

This project was initialized from the Galaxy monorepo template. The original
template agent instructions are preserved in `AGENTS.template.md`. The
Python/Tk version of Foltree is kept at the `legacy-python` tag.
`HANDOFF.md` holds the current state and next steps.

- Logic belongs in `packages/core` (platform-free; `core/node` for `node:fs`).
  The editor UI belongs in `packages/workbench`, shared by `apps/heavy`
  (Tauri) and `apps/light` (website). Platform code stays in the apps.
- The apps import the packages' `dist/`: run `bun run build:packages` after
  changing `core`, `ui` or `workbench`. Restart the website's dev server
  after rebuilding them; it can serve half-built packages otherwise.
- The website must keep `ssr.noExternal` for `@galaxy/ui` and `workbench`
  (`apps/light/vite.config.ts`), or every page hangs in dev.
- `@galaxy/ui`'s `Icon` strips `width`/`height` attributes from the whole
  SVG, so icons must not use `<rect>`/`<image>`: draw them with paths.

Verify with `bun run test`, `bun run typecheck` and package-local builds, e.g.
`bun run --filter light build`; `cargo check` in `apps/heavy/src-tauri` for Rust.
