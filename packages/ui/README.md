# Galaxy Design System

A personal, cross-product design system for building web, desktop and mobile applications — primarily with **SolidJS, Tailwind CSS, TypeScript and Tauri**. Galaxy is the shared design language behind very different products (SaaS apps, dashboards, docs sites, landing pages, internal tools, desktop apps and creative interactive experiences), giving them all a recognizable level of quality, consistency and craftsmanship.

Galaxy is intended to eventually replace third-party UI libraries (e.g. daisyUI) while keeping Tailwind CSS + CSS variables as the styling foundation. It ships design tokens, themes, reusable components, interaction patterns and visual guidelines — no external component dependencies.

> **What makes Galaxy recognizable.** Galaxy is not another cool-gray-and-indigo SaaS kit. It is an *astronomical instrument* system that ships **three switchable identities** sharing one component layer — flip a single `data-theme` attribute and the whole system re-skins (type, color, rounding, depth and even the canvas texture):
>
> - **Observatory** *(default · light · charted)* — warm chart paper, ink-navy and a sodium-amber signal, set in **Space Grotesk + JetBrains Mono** over a hairline coordinate grid. Crisp, near-square corners. The everyday product face.
> - **Deep Field** *(dark · luminous · cosmic)* — near-black canvas where color behaves like *light*: violet→cyan glows on focus, live and active states only. **Sora + DM Mono**, soft capsules. (Aliased to the legacy `data-theme="dark"` / `.dark` selectors, so it is also the dark mode.)
> - **Almanac** *(warm · editorial · ink)* — cream almanac paper, 2px ink borders and a printed-not-rendered vermillion, with a **Newsreader** serif display over **Archivo** labels and hard letterpress shadows. The contrarian anti-tech take.
>
> **Sources:** authored from a written brief only — no codebase, Figma file or existing brand assets were provided. If you have an existing repo or Figma library, share it and the tokens/components here can be reconciled against it.

## Core principles
Beautiful by default · Consistent across products · Flexible and themeable · Accessible and inclusive · Fast to implement · Easy to maintain · Suitable for both professional software and creative websites.

---

## VISUAL FOUNDATIONS

**Overall vibe.** An astronomical instrument, not a generic dashboard. Precise, charted and quiet, with real character: every identity reads as *measured* — coordinates, ticks, monospace data — rather than decorated. The default (Observatory) feels like an observatory print; the system stays restrained but never sterile or anonymous.

**Color.** Each theme owns a complete neutral world plus one brand signal, applied through **semantic tokens** (`--surface`, `--text`, `--accent`, `--danger-subtle`…), never raw palette values — so a theme swap is a token re-point, not a re-style. Observatory pairs warm chart-paper neutrals and ink-navy with a **sodium-amber** accent (`--accent` / `#c9742a`) and an observatory-teal signal. Deep Field inverts to a violet-tinted dark world with a luminous **violet** accent (`#8b7bff`) and cyan info. Almanac runs cream-paper neutrals with a printed **vermillion** (`#b03a1f`) and botanical green. Four semantic hues — success / warning / danger / info — are retuned per theme so they always sit in the theme's color world. Gradients are never decorative: Observatory uses none (texture is the grid), Deep Field uses a single cosmic radial behind the canvas, Almanac is flat paper.

**Typography.** Type is part of the identity and re-points per theme through `--font-*` variables, so swapping themes swaps type with zero component changes. **Observatory** — `Space Grotesk` (instrument-panel grotesque) + `JetBrains Mono` for data, coordinates and keys. **Deep Field** — `Sora` (quiet geometric) + `DM Mono`. **Almanac** — `Archivo` for UI/labels with a `Newsreader` serif on `--font-display` (headings pick this up automatically). Scale runs 11→60px on a ~1.2 ratio tuned for density. Headings use semibold (Almanac's serif a touch lighter) with tight negative tracking; body is 14px regular at 1.5 line-height; eyebrows are 12px semibold uppercase with `0.06em` tracking. `text-wrap: balance` on headlines, `pretty` on paragraphs.

**Spacing & layout.** 4px base grid (`--space-1`…`--space-32`). Control heights are standardized (sm 28 / md 36 / lg 44px) so form elements align. App shells use a 260px sidebar + 56px topbar; content sits in centered max-width containers (640–1400px) with 24px gutters. Layout is built with fl/grid + `gap`, never margin hacks.

**Radius.** Rounding is part of each identity and re-points per theme; components only ever read `--radius-*`. **Observatory** is crisp and near-square (`--radius-md` 3px, cards 4px) — instrument-panel precision. **Deep Field** is soft and generous (`--radius-md` 10px, cards 14px) — luminous capsules. **Almanac** is hard-edged (`--radius-md` 2px) — letterpress. `--radius-full` stays round everywhere for avatars, pills and toggles.

**Elevation, borders & shadows.** Depth is re-pointed per theme through `--shadow-*`. Observatory uses tight ink contact shadows over hairline borders; Deep Field leans on borders plus a luminous outer glow (the focus ring carries a violet halo); Almanac uses hard offset "letterpress" shadows. Surfaces are defined by a 1px hairline `--border` first (2px ink edges in Almanac via `--border-strong`), with shadow added only when an element floats.

**Cards.** White (`--surface`) on a faintly off-white (`--bg`) canvas, 1px `--border`, `--radius-lg`, `--shadow-sm`. Interactive cards lift 1px and deepen to `--shadow-md` on hover. Header pattern = title + subtitle on the left, actions on the right.

**Motion.** Quick and purposeful — `--duration-fast` (140ms) for most micro-interactions, `--duration-normal` (220ms) for menus/toggles, `--duration-slow` (360ms) for modals/drawers. Default curve `--ease-standard` (`cubic-bezier(0.2,0,0,1)`); entrances decelerate (`--ease-entrance`), toggles/knobs get a gentle `--ease-spring` overshoot. **Nothing loops or bounces decoratively.** `prefers-reduced-motion` zeroes all durations globally.

**Hover / press states.** Hover = a small background or color shift toward the surface-hover / accent-hover token (never a random tint). Press = a subtle `scale(0.97)` on buttons and `scale(0.92)` on icon buttons, plus the active color. Links shift toward the accent.

**Focus.** Always visible: a 2-layer `box-shadow` ring (`--ring-focus`) = a surface-colored separator + a translucent halo in the theme's accent (amber / violet glow / vermillion). Danger controls use a red variant.

**Transparency & blur.** Used sparingly and only where it carries meaning: the marketing nav is a `backdrop-filter: blur(12px)` translucent bar; modals dim the page with a `--overlay` scrim + a faint 2px backdrop blur. No frosted-glass everywhere.

**Dark mode & themes.** Galaxy's "dark mode" is the **Deep Field** theme — selected with `data-theme="deep-field"`, and aliased to the legacy `data-theme="dark"` / `.dark` selectors so existing dark-mode wiring keeps working. The other two themes (Observatory default, Almanac) are selected the same way. Each theme re-points the full semantic layer (surfaces darken or warm, borders carry the structure, semantic backgrounds become theme-correct tints) plus fonts, radius, shadows and the `--canvas-*` texture — so one attribute changes everything, components included.

---

## CONTENT FUNDAMENTALS

**Voice.** Confident, plain and calm. Short declaratives over hype. We describe what something *does*, not how amazing it is. Marketing copy can be aspirational ("software that feels inevitable") but product UI is functional and direct.

**Person & address.** Product UI addresses the user as **you** ("You're all caught up", "Update your card to continue") and refers to the product/team as **we** sparingly. Marketing uses "you/your".

**Casing.** **Sentence case everywhere** — buttons, labels, menu items, headings, table headers excepted (table column headers are uppercase micro-labels with letter-spacing). Never Title Case For Buttons. Eyebrows/overlines are UPPERCASE with tracking.

**Tone specifics.**
- Buttons are verbs: "Save changes", "Invite", "Create workspace", "Sign in".
- Empty states pair a calm headline with one next action: "No projects yet" → "Create your first project."
- Errors are specific and non-blaming: "That name is taken.", "Payment failed — update your card to continue."
- Success is brief: "Saved", "Deployed".
- Numbers are concrete and formatted ($48.2k, 2,419, 99.9%, 6m 12s).

**Punctuation & symbols.** Sentence fragments are fine in supporting copy. Use a real middle dot (·) for separators and an en-dash (–) for ranges. Keyboard shortcuts render in `<kbd>` mono (⌘K, Esc, ⏎).

**Emoji.** Not used in product UI or marketing. Status and meaning are carried by color, icons and badges — never emoji.

---

## ICONOGRAPHY

Galaxy uses a **single line-icon system**: outline icons on a 24×24 grid, **1.8px stroke**, round caps and joins, drawn with `stroke="currentColor"` so they inherit text color and adapt to theme. This matches the Lucide/Feather visual language (the de-facto match for this aesthetic).

- **In this project**, icons live in `ui_kits/console/Icons.jsx` as a small inline-SVG set (`grid`, `users`, `chart`, `folder`, `settings`, `search`, `bell`, `plus`, `chevron`, `arrow`, `check`, `logout`, `edit`, `trash`, `zap`, `dots`, and the `galaxy` brand glyph). The marketing kit imports the same file — one icon source across products.
- **Substitution flag:** no proprietary icon font was provided, so this hand-rolled set follows the **Lucide** convention. For production, install [`lucide-solid`](https://lucide.dev) (or `lucide-react`) and use those icons directly — the stroke weight and grid already match, so swapping is seamless. Replace the inline set in `Icons.jsx` when you do.
- Sizing: 15–18px inside controls and nav, 22px for feature/section accents. Icon-only buttons must always carry an accessible `label`.
- The brand mark (`assets/galaxy-mark.svg`, `assets/galaxy-glyph.svg`) is an orbital ellipse motif — used at 24px in nav, 28–48px in auth/hero. The `mark` tile ships on a sodium-amber fill (Observatory); the `glyph` is drawn with `currentColor` so it adopts the theme accent automatically.
- Unicode is used only for true symbols: ⌘ ⏎ Esc in `<kbd>`, · and – as separators. No emoji.

---

## THEME ARCHITECTURE

Two token layers (see `tokens/colors.css`):
1. **Palette** — per-theme raw ramps (a warm gray ramp + brand/signal hues, redefined inside each theme scope so even primitives that read raw `--gray-*` stay theme-correct).
2. **Semantic** — meaning-based aliases consumed by app code (`--surface`, `--text-muted`, `--accent`, `--danger-subtle`, `--border-strong`…).

Galaxy ships **three themes** as scopes on `<html>`:
- `:root` → **Observatory** (default)
- `[data-theme="deep-field"]` → **Deep Field** (also `[data-theme="dark"]` / `.dark`)
- `[data-theme="almanac"]` → **Almanac**

Each scope re-points the semantic layer **and** `--font-*` (typography.css), `--radius-*` (radius.css), `--shadow-*` / focus rings (shadows.css) and the `--canvas-*` texture tokens (applied to `body` in base.css). To switch identity, set `data-theme` on the root element. To make a new theme, add a scope that re-points the same token families. To re-brand within a theme, repoint `--accent*`. Tailwind consumers map these variables in `tailwind.config` (e.g. `colors.surface = 'var(--surface)'`). See the **Theme switcher** card in the Design System tab for a live demo.

## COMPONENT ARCHITECTURE

Components are self-contained React primitives styled exclusively through CSS variables (no CSS-in-JS lib, no npm UI deps). Each consumes semantic tokens, exposes a small typed prop API (`.d.ts`), supports both light/dark automatically, and bakes in focus rings + ARIA. They're authored in React here for the design-system runtime; the production SolidJS implementations should mirror these prop contracts and token usage 1:1.

## ACCESSIBILITY STANDARDS

- Visible focus on every interactive element (2-layer ring; never `outline:none` without a replacement).
- Color is never the sole signal — status uses icon + text + color (badges carry dots, alerts carry icons).
- Targets ≥ 44px where touch matters (`--control-height-lg`).
- Inputs are label-associated (`htmlFor`/`id`); errors set `aria-invalid` and are announced in text.
- Overlays trap intent: Escape + backdrop close on Dialog/Drawer; menus close on outside-click + Escape.
- Contrast targets WCAG AA for text and UI; `prefers-reduced-motion` removes animation.

---

## INDEX — what's in this project

**Root**
- `styles.css` — the single entry point consumers link (import manifest only).
- `readme.md` — this guide.
- `SKILL.md` — Agent-Skill front-matter for using Galaxy in Claude Code.

**`tokens/`** — `fonts.css` (loads all three type pairings), `colors.css` (the three theme scopes), `typography.css` (theme-scoped families + shared scale), `spacing.css`, `radius.css` (theme-scoped), `shadows.css` (theme-scoped), `motion.css`, `base.css` (reset, display-font headings, per-theme canvas texture).

**`assets/`** — `galaxy-mark.svg` (logo tile), `galaxy-glyph.svg` (currentColor glyph).

**`guidelines/`** — foundation specimen cards (Themes, Type, Colors, Spacing, Brand) rendered in the Design System tab. The **Theme switcher** card (`theme-playground.html`) is a live demo of all three identities reskinning the real components.

**`components/`** — reusable primitives, grouped:
- `forms/` — Button, IconButton, Input, Textarea, Select, Checkbox, Radio, Switch, Slider, Combobox, ChipInput
- `display/` — Card (+ CardHeader), Badge, Tag, Avatar, Table, Stat, Accordion
- `feedback/` — Alert, Toast, Tooltip, Spinner, Skeleton, EmptyState, Progress, Banner
- `navigation/` — Tabs, Dropdown, Dialog, Drawer, Breadcrumbs, Pagination, Stepper, Menubar
- `overlay/` — Popover, CommandPalette, DatePicker

**`ui_kits/`** — full product recreations (live demos in the Design System tab):
- `console/` — interactive SaaS app (login → dashboard → settings). `index.html` runs it.
- `marketing/` — full landing page (hero → pricing → CTA). `index.html` runs it.

**`templates/`** — starting points consuming projects can copy (each loads the system via its sibling `ds-base.js`):
- `marketing-landing/` — the marketing landing page as a Design Component (`MarketingLanding.dc.html` + `landing.jsx`).
- `saas-console/` — the interactive console as a Design Component (`SaasConsole.dc.html` + `app.jsx`).

**`_solid/`** — a 1:1 **SolidJS** port of every component (`.tsx`, typed props, idiomatic signals), for production Solid/Tauri apps. Source only — the leading underscore keeps it out of the design-system compile (so it doesn't collide with the React components); it is not loaded by the preview. Same prop contracts, same tokens; see `_solid/README.md` for the port conventions.

Each component directory has `<Name>.jsx`, `<Name>.d.ts`, `<Name>.prompt.md`, and a `*.card.html` specimen. The compiler bundles all components into `window.GalaxyDesignSystem_<namespace>` — run the design-system check to get the exact namespace before mounting in raw HTML.
