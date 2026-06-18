# TODOs — Astronomia

This file consolidates `TODO` markers and gives a prioritized checklist of edits commonly required when turning this starter into a production site.

---

High priority

- [ ] Create a `.env` from `.env.example` and fill required values (Supabase, ADMIN_WHITELIST, etc.). Without valid keys auth will be disabled.
- [ ] `src/i18n/routes.ts` — Trim to only the locales you will serve (affects sitemap and hreflang).
- [ ] `src/middleware.ts` and `src/lib/middleware/routes.ts` — Add/adjust `protectedRoutes` and `adminRoutes` to match your app routes and set `ADMIN_WHITELIST` env accordingly.

Medium priority

- [ ] `src/routes/robots.txt.ts` — Update robots rules for production vs. staging; ensure sitemap URL is correct for your deployment domain.
- [ ] `src/global.d.ts` — Remove/comment env vars you don't use and add typings for any custom env values your project needs.
- [ ] `packages/core/src/supabase.ts` — Verify that the env variable names match your deployment provider.
- [ ] Update favicons & web app manifest — Generate a favicon package (for web, iOS, Android) at https://realfavicongenerator.net/, then replace files in `public/` (e.g. `favicon.ico`, `favicon-*.png`, `apple-touch-icon.png`, `site.webmanifest`) and verify the link/meta tags in `src/entry-server.tsx` point to the correct filenames.

Low priority

- [ ] `src/app.css` — Personalize color tokens and theme variables (light/dark).
- [ ] `src/components/*` — Replace example UI (Avatar, Nav, Footer) with your branding and copy.

Notes & workflow

- Search the repo for `TODO :` (note the space after the colon) to jump to inline guidance comments.
- Use this file as your checklist; check items off here or create issues for larger tasks.
- After making changes, run the dev server and verify the sitemap/robots and protected routes behave as expected.
