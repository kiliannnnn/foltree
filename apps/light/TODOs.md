# TODOs — Astronomia

This file consolidates `TODO` markers and gives a prioritized checklist of edits commonly required when turning this starter into a production site.

---

High priority

- [ ] Create a `.env` from `.env.example` and fill required values (Supabase, ADMIN_WHITELIST, etc.). Without valid keys auth will be disabled.
- [ ] `astro.config.mjs` — Set `site` to your production URL and trim `i18n.locales` to only the locales you will serve (affects sitemap and hreflang).
- [ ] `src/database.types.ts` — Replace the placeholder with your actual database types/schema; this enables typed Supabase responses and better DX.
- [ ] `src/middleware.ts` — Add/adjust `protectedRoutes` and `adminRoutes` to match your app routes and set `ADMIN_WHITELIST` env accordingly.

Medium priority

- [ ] `src/pages/robots.txt.ts` — Update robots rules for production vs. staging; ensure sitemap URL is correct for your `site` setting.
- [ ] `src/env.d.ts` — Remove/comment env vars you don't use and add typings for any custom env values your project needs.
- [ ] `src/lib/supabase.ts` — Verify that the env variable names match your deployment provider and that `Database` generic points to `src/database.types.ts`.
 - [ ] Update favicons & web app manifest — Generate a favicon package (for web, iOS, Android) at https://realfavicongenerator.net/, then replace files in `public/` (e.g. `favicon.ico`, `favicon-*.png`, `apple-touch-icon.png`, `site.webmanifest`) and verify meta/link tags in `src/layouts/Base.astro` point to the correct filenames.

Low priority

- [ ] `src/styles/global.css` — Personalize color tokens and theme variables (light/dark).
- [ ] `src/components/*` — Replace example UI (Avatar, Nav, Footer) with your branding and copy.

Notes & workflow

- Search the repo for `TODO :` (note the space after the colon) to jump to inline guidance comments.
- Use this file as your checklist; check items off here or create issues for larger tasks.
- After making changes, run the dev server and verify the sitemap/robots and protected routes behave as expected.
