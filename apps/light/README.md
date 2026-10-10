# Astronomia

A fast, multi-language SolidStart starter template with authentication (Supabase), theming, and i18n-ready routing so you can bootstrap content sites and dashboards quickly.

## What this template provides
- SolidStart (Solid.js) with server-side rendering
- Tailwind CSS (with daisyUI utilities)
- Supabase authentication (signup / signin flows)
- Provider-neutral billing scaffolding with Polar as the first adapter
- Localized routing (example locales: en / fr / es / ja)
- Middleware for protected routes and admin gating
- Sitemap and robots endpoints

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
The middleware exposes the signed-in Supabase user (if any) as `event.locals.sb_user`. Use `getLocals()` (`src/lib/locals.ts`) in page components to read the current user.

Example (page component):

```tsx
const { user, isAdmin } = getLocals();
if (!user) {
	// redirect or render a login CTA
}
```

Core route protection stays version-controlled:

- `dashboard` is protected.
- `admin` is protected and requires an ID listed in `ADMIN_WHITELIST`.
- `contact` is blocked during maintenance level 1.

Deployment-specific sections can extend those defaults with server-only environment variables:

```env
ADDITIONAL_PROTECTED_ROUTES=about,/account
ADDITIONAL_ADMIN_ROUTES=/api/private
ADDITIONAL_MAINTENANCE_BLOCKED_ROUTES=about,/checkout
MAINTENANCE_LEVEL=0
```

Entries are comma-separated canonical i18n route keys or literal paths beginning with `/`.
Canonical keys expand across every locale. For example, `dashboard` covers `/dashboard`,
`/fr/tableau-de-bord`, `/es/tablero`, and `/ja/dashiboudo`. Literal paths are used as written.

Each entry matches the section itself and segment-safe descendants: `/account` matches
`/account/settings`, but not `/accounting`. Invalid paths, empty entries, unknown canonical
keys, and maintenance levels outside `0`, `1`, or `2` fail during server startup.

`MAINTENANCE_LEVEL=1` blocks the default and configured maintenance sections.
`MAINTENANCE_LEVEL=2` blocks every route except the maintenance page itself.


## First edits you should make (high impact / small effort)
- Update `src/i18n/routes.ts` to only include the locales you will ship.
- Create a `.env` from `.env.example` and fill your Supabase keys (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) and any `PUBLIC_*` values.
- Update `ADMIN_WHITELIST` in your environment (comma-separated user IDs) if you use admin routes.

## Environment variables
- Server-side: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ADMIN_WHITELIST` (comma-separated IDs), `ADDITIONAL_PROTECTED_ROUTES`, `ADDITIONAL_ADMIN_ROUTES`, `ADDITIONAL_MAINTENANCE_BLOCKED_ROUTES`, `MAINTENANCE_LEVEL`
- Billing: `API_BASE` or `PUBLIC_API_BASE`. Checkout and portal routes are resolved against the current request origin. Provider credentials belong only to `apps/server`.
- Public (used in client or templates): `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `PUBLIC_RYBBIT_URL` (the full Rybbit script src, `?siteId=` included)

The checkout adapter resolves `/success` and `/dashboard` against the current request origin and appends `checkout_id={CHECKOUT_ID}` to the success URL. The success page uses that ID server-side to display product-specific confirmation content without trusting purchase details supplied by the browser.

Pricing and catalog cards are populated from provider products. Use product metadata to adapt their presentation without changing the page components:

- `surface`: `pricing`, `catalog`, `tip`, or `both`
- `kind`: `subscription`, `digital`, `physical`, `usage`, or `service`
- `featured`: `true` to highlight the product
- `sort`: numeric display order
- `cta`: checkout button label
- `features`: benefit labels separated by `|`, for example `Unlimited projects|Priority support|Team access`

The products page uses product media uploaded to the billing provider as its image gallery. Products without media receive a neutral placeholder.

On the pricing page, any other metadata is shown automatically as a plan advantage. For example, `credits=100` is rendered as `Credits: 100`. Pricing plans are ordered by their active price, and trial labels are read directly from the provider product.

For optional project support, create a pay-what-you-want product with `surface=tip`. Its provider-defined minimum, maximum, preset amount, and currency are used by the tip form on the About page.

The Supabase client is created in `packages/core/src/supabase.ts` and consumed by `src/middleware.ts`.

## Where to customize (important files)
- `src/i18n/routes.ts` and `src/i18n/ui.ts` — locales and per-locale route slugs.
- `src/lib/billing/` — provider-neutral billing runtime, Polar adapter, and catalog helpers.
- `src/middleware.ts` — enforce maintenance, authentication, admin, and status-page behavior.
- `src/lib/middleware/routes.ts` — configure core route defaults and route-policy parsing.
- `src/entry-server.tsx` — default meta tags, favicon links, and the document shell.
- `src/routes/robots.txt.ts` — robots rules and sitemap URL.
- `src/lib/sitemap.ts` — sitemap path generation.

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
`apps/light/.generated/favicon-data.json`; keep `src/entry-server.tsx` aligned
if the generator's markup changes.

## License

See `LICENSE` in this directory for licensing details. If you want a commercial license or have redistribution questions, contact the repository owner.
