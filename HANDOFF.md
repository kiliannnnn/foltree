# HANDOFF — Foltree on Galaxy

Session-to-session state. Replace "Current state" with what is true now
rather than appending a diary.

## Current state (2026-10-10)

Foltree 4.0.0 is a TypeScript rewrite on the Galaxy monorepo template. The
Python/Tk app (3.1) lives at the `legacy-python` tag.

- `packages/core`: tree model, parser, renderers, ignore rules, scanner and
  builder behind `ScanSource` / `BuildTarget`; `core/node` has the `node:fs`
  adapters. Ported test suite (116 tests) plus a differential run against
  the Python version (identical output on 24 inputs).
- `packages/workbench`: the Solid editor shared by both apps, with a
  `Platform` interface (`src/platform.ts`) and the browser platform
  (`src/web.ts`: File System Access API, directory upload, zip download).
- `apps/heavy`: Tauri desktop app. `src-tauri/src/lib.rs` has small
  filesystem commands; `src/lib/platform.ts` is the desktop platform.
- `apps/light`: website; the home page is the workbench (client-only).
- `apps/terminal`: Node CLI (`foltree scan|build`), 14 tests.
- Removed from the template: server, extension, Rust terminal, Supabase,
  billing, auth/commerce pages, Android/iOS projects.
- CI: `.github/workflows/ci.yml` (tests, typecheck, builds, round-trip of a
  clean export of the repo in every format).

## Verified

- `bun run test`, `bun run typecheck`, builds of every workspace, `cargo check`.
- Website in the browser: paste/detect, format conversion, settings
  persistence, create dialog, phone layout, French locale; web source and
  target exercised against real directory handles (OPFS).
- Desktop: `tauri dev` starts; its UI was checked in a browser tab only.

## Not yet verified / next steps

- Desktop app interactively: native folder/save dialogs, scanning and
  building through the Rust commands, drag and drop, "open when done".
- Publishing the CLI to npm: it imports the workspace `core`, so it needs a
  bundle step first (today: `bun link` in
  `apps/terminal`).
- Desktop release builds (`tauri build`) and a CI job for them.
- Legal pages on the website are still the template's placeholder texts
  (Supabase/Galaxy mentions removed, real publisher details missing).
- `bun run icons` regenerates Tauri's Android/iOS icon sets too; delete
  `apps/heavy/src-tauri/icons/{android,ios}` afterwards.
