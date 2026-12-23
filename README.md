# 🌳 Foltree

Turn folders into text, and text back into folders.

- 📝 Document a project's structure for a README, an issue or a chat
- 🔄 Turn an AI-generated or hand-written structure into real folders and files
- 🖥️ A desktop app, a website that runs entirely in your browser, and a CLI

```
myapp/
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── components/
│   │   └── Button.tsx
│   └── main.ts
├── assets/
├── Dockerfile
└── README.md
```

## 🚀 Quick start

Requires [Bun](https://bun.sh) 1.4.4 or newer; the CLI itself runs on Node.js
20 or newer. The desktop app also needs Rust and the
[Tauri prerequisites](https://tauri.app/start/prerequisites/).

```bash
bun install
bun run build:packages     # shared packages the apps import
```

| | |
|---|---|
| Website | `bun run dev:light`, then open <http://localhost:4321> |
| Desktop app | `bun run dev:heavy` |
| CLI | `bun run --filter terminal build && cd apps/terminal && bun link`, then `foltree --help` |

## 🖥️ The app

The desktop app and the website share one editor: two columns, **Folders** and
**Text**. The round button between them swaps which side is the source.

| | |
|---|---|
| **Folders → Text** | open or drop a folder; its tree is on the left, the text on the right |
| **Text → Folders** | paste or type a structure; the folders it would make are shown as you go |
| **Hide** | leave a file or folder out of the text, without scanning again |
| **Format** | switch between formats; your edits are converted, not lost |
| **Filters** | max depth, sizes, `.gitignore`, symlinks and ignored names (gitignore syntax); in Settings on desktop, a popover on the website |
| **Copy / Copy for README** | plain, or wrapped in a ```` ``` ```` block ready to paste into Markdown |
| **Save as…** | to `.txt` / `.md` / `.json` / `.yaml` |
| **Create folders** | pick a destination, see what will happen, optionally add a README |
| **Command menu** | `Ctrl+K` / `⌘K` finds any action or format |

Scan options apply as soon as you change them. If you have edited the text,
nothing is overwritten: the status line asks you to rescan instead, and
**Undo** brings back the text a rescan or **Clear** replaced.

While you type or paste, the line under the text shows how it is understood
(*Reads as Tree: 3 folders, 7 files*), so you know before building.

On the website nothing leaves your browser. Chromium-based browsers can read
and write folders directly; elsewhere folders are read through a directory
upload and structures are created as a zip download.

Shortcuts (`⌘` instead of `Ctrl` on macOS): `Ctrl+K` command menu · `Ctrl+E`
swap · `Ctrl+O` open · `Ctrl+S` save · `Ctrl+Shift+C` copy · `Ctrl+Enter`
create · `F5` / `Ctrl+R` rescan (desktop).

### Paste anything

The text side is built for structures as people actually paste them:

- **A whole chat answer.** Only the first ```` ``` ```` code block is read, so the
  prose around it does not turn into folders.
- **Comments.** `main.py  # entry point`, `utils/ // helpers`, `docs ← here`:
  the comment is dropped (`C#` and `issue#12.md` are kept).
- **Any tree style.** `├──`, `├─`, `|--`, `+---`, guides of any width, the
  output of `tree` (including its footer) and Windows `tree /F` / `tree /A`.
- **Path lists**, one per line, from `find .` or `git ls-files`.
- **Folder emoji** such as `📁 src` mark a folder and are not part of the name.

## ⌨️ CLI

```bash
# Print a structure
foltree scan .
foltree scan ~/code/myapp -f markdown -o structure.md
foltree scan . --max-depth 2 --sizes --summary
foltree scan . --gitignore -i "*.log" -i "tmp/"

# Create folders from a structure
foltree build -i structure.txt -o ./scaffold
cat structure.md | foltree build -o ./scaffold
foltree build -i structure.txt -o ./scaffold --dry-run   # preview only
```

`scan` writes to stdout, so it pipes: `foltree scan . | pbcopy`.

### Formats

`tree`, `ascii`, `indented`, `markdown`, `json`, `yaml`, `paths`: every one
of them round-trips, so you can scan in one format and build from another.
`build` auto-detects the input format unless you pass `-f`. Short names work
too: `md`, `yml`, `txt`.

```bash
git ls-files | foltree build -o ../skeleton   # an empty copy of a repo's layout
foltree scan . -f paths | grep test            # one path per line, for scripts
```

`build` creates every entry it is given, including names like `.env` or
`build/` that `scan` skips by default; pass `--ignore` to leave some out.
`--readme` writes the README inside the new top folder and never replaces a
README that already has content. Existing files are never emptied unless you
pass `--overwrite`.

### Ignore patterns

Full gitignore syntax: `*.log`, `build/`, `/only-at-root`, `**/tmp`, and `!keep.log`
to re-include. A bare name like `dist` matches a whole path segment, so it does
not catch `distribution`.

## 🛠️ Development

Foltree is built on the Galaxy monorepo
template (Bun workspaces):

```
foltree/
├── packages/
│   ├── core/         # tree model: parse, render, scan, build (TypeScript)
│   │   └── src/node/ # node:fs adapters used by the CLI
│   ├── workbench/    # the editor shared by the desktop app and the website
│   ├── ui/           # @galaxy/ui design system
│   └── types/
├── apps/
│   ├── heavy/        # desktop app (Tauri + Solid)
│   ├── light/        # website (SolidStart)
│   └── terminal/     # CLI (Node)
└── scripts/
```

Both directions share one tree model, which is what makes round-tripping
reliable. Scanning and building go through small `ScanSource` / `BuildTarget`
interfaces, so the CLI (`node:fs`), the desktop app (Tauri commands) and the
website (browser file APIs, or a zip) all run the same code.

```bash
bun run test         # core and CLI test suites
bun run typecheck    # every workspace
bun run build        # everything, apps included
```

The Python version (3.1) is kept at the `legacy-python` tag.

## 🔁 Upgrading from 3.x

Foltree 4 is a rewrite in TypeScript; the formats, the parser's behaviour and
the CLI's commands and flags are unchanged.

- **The CLI is a Node program.** Install it with `bun link` in
  `apps/terminal` instead of `pip install`. Bare `foltree` prints help instead of opening the
  app.
- **The desktop app is a native Tauri app** instead of Tk.
- **There is a website** with the same editor, running locally in the browser.
- **Drag and drop** a folder onto the app or the website to scan it.

## 💡 Ideas

- Optional file contents (e.g. `main.py: print("hi")`) when building
- Watch a folder and keep a README section in sync
- Structure diffing (what changed since last scan)
- Templates for common project layouts

## 🤝 Contributing

Issues and enhancement requests welcome.

## 📄 License

MIT.
