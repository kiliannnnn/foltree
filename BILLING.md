# Billing

Galaxy exposes billing through `apps/server`. Polar credentials and SDK calls remain server-side. Supabase stores the account-facing subscription read model from signed webhooks and reconciliation.

## Configuration

Set the API, Polar credentials, and these Supabase values in the root `.env`, then run `npm run generate:env`:

```dotenv
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SECRET_KEY=
PUBLIC_SUPABASE_URL=
PUBLIC_SUPABASE_ANON_KEY=
```

The secret key is copied only to `apps/server`. Heavy and extension receive only the `PUBLIC_*` values. Terminal uses `SUPABASE_URL` and `SUPABASE_ANON_KEY`. `GALAXY_ACCESS_TOKEN` or `--token` remains available as a non-persistent CI override.

Light supplies absolute checkout return URLs using the current request origin. Add production web origins to `CORS_ALLOWED_ORIGINS`. Native clients omit return URLs and use Polar's configured defaults.

Apply `supabase/migrations/20260608190000_billing.sql` before enabling webhooks.

## API

Public:

- `GET /billing/status`
- `GET /billing/products?placement=pricing|catalog|tip`
- `POST /billing/products/checkout`
- `POST /billing/tips/checkout`
- `GET /billing/checkouts/:id/status`

Authenticated with a Supabase bearer token:

- `GET /billing/subscription`
- `POST /billing/subscription/subscribe`
- `POST /billing/subscription/change`
- `POST /billing/subscription/cancel`
- `POST /billing/subscription/resume`
- `POST /billing/subscription/portal`

Polar sends subscription events to `POST /billing/webhooks/polar`. API errors use `{ code, message, retryable, requestId }`.

## CLI

```bash
galaxy auth login
galaxy auth status
galaxy tip 5
galaxy tip 5.50 --open
galaxy subscription plans
galaxy subscription subscribe --plan <provider-product-id> --open
galaxy subscription status
galaxy subscription change --plan <provider-product-id>
galaxy subscription cancel --reason unused
galaxy subscription resume
galaxy subscription portal --open
galaxy auth logout
```

When using npm, place command arguments after `--`:

```bash
npm run dev:run -w terminal -- tip 5
```

## Sandbox samples

Start the server and run the non-mutating smoke checks:

```bash
npm run dev:server
BILLING_TEST_EMAIL=tester@example.com \
BILLING_TEST_PASSWORD='sandbox-password' \
npm run test:billing:sandbox
```

Credentials are optional for public checkout samples. With credentials, the script also checks authentication, historical subscription reconciliation, duplicate-subscription protection, and portal creation.

Plan change, cancellation, and resume are opt-in and refused unless `POLAR_SERVER=sandbox`:

```bash
npm run test:billing:sandbox -- --mutate
```

Manual app checks:

- Light: open `/pricing`, `/products`, and the tip UI; verify checkout returns to the same local origin.
- Heavy: sign in, open Pricing, then verify Profile and `/account/subscription` show the reconciled plan.
- Extension: load the generated unpacked extension, open the popup, then open Options and test login, tip, and subscription actions.
- Terminal: run `auth login`, `subscription status`, `tip 5`, and `subscription portal --open`.
