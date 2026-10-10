# Agent Instructions — Foltree

- Always work directly on the main branch of this repository. In this repo
  that is `master` (the remote's default branch; there is no `main`).
- Commit and push to it directly; do not create feature branches or PRs
  unless explicitly asked.

This project was initialized from the Galaxy monorepo template. The original
template agent instructions are preserved in `AGENTS.template.md`. The
Python/Tk version of Foltree is kept at the `legacy-python` tag.

Use `package.json` for npm workspace scripts and `apps/heavy/src-tauri` for
Tauri native configuration.

Prefer focused changes, workspace-aware npm commands such as
`npm run test -w core`, and package-local verification before broader builds.
