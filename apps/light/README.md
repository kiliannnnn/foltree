# Astronomia

A fast, multi-language Astro starter template with authentication (Supabase), theming, and i18n-ready routing so you can bootstrap content sites and dashboards quickly.

## What this template provides
- Astro + Partial Solid.js integration
- Tailwind CSS (with daisyUI utilities)
- Supabase authentication (signup / signin flows)
- Localized routing (example locales: en / fr / es / ja)
- Middleware for protected routes and admin gating
- Sitemap, robots endpoint, and Partytown integration

## Quick start
Requirements: Node.js (>=22) and npm or pnpm.

1. Install dependencies

```bash
npm install
```

2. Dev server

```bash
npm run dev
```

3. Build/preview

```bash
npm run build
npm run preview
```

## Middleware & protected routes
The middleware exposes the signed-in Supabase user (if any) as `Astro.locals.sb_user`. Use it in pages/layouts to protect routes or to read the current user.

Example (Astro page):

```astro
---
const user = Astro.locals.sb_user;
if (!user) {
	// redirect or render a login CTA
}
---
```

You can add admin or other protected routes in `src/middleware.ts`.


## First edits you should make (high impact / small effort)
- Set your production URL in `astro.config.mjs` -> `site` (used by sitemap & absolute URLs).
- Update `i18n.locales` in `astro.config.mjs` to only include the locales you will ship.
- Create a `.env` from `.env.example` and fill your Supabase keys (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) and any `PUBLIC_*` values.
- Fill `src/database.types.ts` with your database schema types (used by the Supabase client generic).
- Update `ADMIN_WHITELIST` in your environment (comma-separated user IDs) if you use admin routes.

## Environment variables
- Server-side: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ADMIN_WHITELIST` (comma-separated IDs)
- Public (used in client or templates): `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `PUBLIC_RYBBIT_URL`, `PUBLIC_RYBBIT_SITE_ID`

The Supabase client is created in `src/lib/supabase.ts` and will be `null` in dev if keys are missing or invalid — the code contains guards for this.

## Where to customize (important files)
- `astro.config.mjs` — set `site` and `i18n.locales`.
- `src/lib/supabase.ts` — this file reads your env vars and instantiates the Supabase client.
- `src/middleware.ts` — configure protected and admin routes and read auth cookies.
- `src/layouts/Base.astro` — default meta tags, scripts (analytics), and hreflang links.
- `src/pages/robots.txt.ts` — robots rules and sitemap URL.
- `src/database.types.ts` — replace the placeholder with your DB types so you get typed Supabase responses.
- `src/env.d.ts` — tidy up and document the env vars you actually use.

## Favicons / Web app icons

This template generates its favicon set and web manifest from the monorepo's
canonical `assets/icon.svg` using RealFaviconGenerator. Its checked-in settings
live in `assets/favicon-settings.json`.

From the repository root, run:

```bash
npm run icons:light
```

The command updates the generated files in this app's `public/` directory.
The generated markup is written to the ignored
`apps/light/.generated/favicon-data.json`; keep `src/layouts/Base.astro` aligned
if the generator's markup changes.

## Template helper notes (where comments were added)
This template includes explicit `// TODO` and short comment blocks in the config, middleware, layouts, and lib files to guide you where to edit values (site URL, locales, Supabase keys, admin whitelist, analytics snippet). Search the repo for `TODO :` to find them.

## TODOs and checklist
See `TODOs.md` for a deduplicated checklist, priorities, and file locations.

## License

See `LICENSE` at the repository root for licensing details. If you want a commercial license or have redistribution questions, contact the repository owner.
