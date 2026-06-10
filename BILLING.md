# Billing

Galaxy exposes billing through `apps/server`. Polar credentials and SDK calls remain server-side. Supabase stores the account-facing subscription read model from signed webhooks and reconciliation.

## Configuration

Set the API, Supabase URL/keys, `SUPABASE_SECRET_KEY`, `POLAR_ACCESS_TOKEN`, and `POLAR_WEBHOOK_SECRET` in the root `.env`, then run `npm run generate:env`.

The extension also needs `WXT_PUBLIC_SUPABASE_URL` and `WXT_PUBLIC_SUPABASE_ANON_KEY`. The CLI uses `GALAXY_SUPABASE_URL`, `GALAXY_SUPABASE_ANON_KEY`, and `GALAXY_API_BASE`. `GALAXY_ACCESS_TOKEN` or `--token` can override persistent CLI auth for CI.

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
galaxy billing tip --amount 500 --open
galaxy subscription plans
galaxy subscription subscribe --plan <provider-product-id> --open
galaxy subscription status
galaxy subscription change --plan <provider-product-id>
galaxy subscription cancel --reason unused
galaxy subscription resume
galaxy subscription portal --open
galaxy auth logout
```
