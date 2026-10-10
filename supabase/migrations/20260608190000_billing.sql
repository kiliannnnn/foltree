create table public.billing_customers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  provider text not null check (provider in ('polar')),
  provider_customer_id text not null unique,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.billing_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  provider text not null check (provider in ('polar')),
  provider_subscription_id text not null unique,
  provider_customer_id text not null,
  provider_product_id text not null,
  product_name text not null,
  status text not null,
  amount integer not null,
  currency text not null,
  recurring_interval text not null,
  recurring_interval_count integer not null default 1,
  current_period_start timestamptz not null,
  current_period_end timestamptz not null,
  trial_start timestamptz,
  trial_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  started_at timestamptz,
  ends_at timestamptz,
  ended_at timestamptz,
  seats integer,
  pending_product_id text,
  pending_applies_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  provider_updated_at timestamptz not null,
  synced_at timestamptz not null default now()
);

create table public.billing_webhook_events (
  provider text not null,
  event_id text not null,
  event_type text not null,
  event_created_at timestamptz not null,
  payload jsonb not null,
  processed_at timestamptz not null default now(),
  primary key (provider, event_id)
);

alter table public.billing_customers enable row level security;
alter table public.billing_subscriptions enable row level security;
alter table public.billing_webhook_events enable row level security;

create policy "billing customers are readable by owner"
  on public.billing_customers for select
  to authenticated
  using (auth.uid() = user_id);

create policy "billing subscriptions are readable by owner"
  on public.billing_subscriptions for select
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.process_billing_subscription_event(
  p_provider text,
  p_event_id text,
  p_event_type text,
  p_event_created_at timestamptz,
  p_payload jsonb,
  p_user_id uuid,
  p_customer jsonb,
  p_subscription jsonb
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.billing_webhook_events (
    provider, event_id, event_type, event_created_at, payload
  ) values (
    p_provider, p_event_id, p_event_type, p_event_created_at, p_payload
  ) on conflict do nothing;

  if not found then
    return false;
  end if;

  insert into public.billing_customers (
    user_id, provider, provider_customer_id, email, updated_at
  ) values (
    p_user_id,
    p_provider,
    p_customer->>'id',
    p_customer->>'email',
    p_event_created_at
  )
  on conflict (user_id) do update set
    provider_customer_id = excluded.provider_customer_id,
    email = excluded.email,
    updated_at = excluded.updated_at
  where public.billing_customers.updated_at <= excluded.updated_at;

  insert into public.billing_subscriptions (
    user_id, provider, provider_subscription_id, provider_customer_id,
    provider_product_id, product_name, status, amount, currency,
    recurring_interval, recurring_interval_count, current_period_start,
    current_period_end, trial_start, trial_end, cancel_at_period_end,
    canceled_at, started_at, ends_at, ended_at, seats, pending_product_id,
    pending_applies_at, metadata, provider_updated_at, synced_at
  ) values (
    p_user_id,
    p_provider,
    p_subscription->>'id',
    p_subscription->>'customerId',
    p_subscription->>'productId',
    p_subscription->>'productName',
    p_subscription->>'status',
    (p_subscription->>'amount')::integer,
    p_subscription->>'currency',
    p_subscription->>'recurringInterval',
    (p_subscription->>'recurringIntervalCount')::integer,
    (p_subscription->>'currentPeriodStart')::timestamptz,
    (p_subscription->>'currentPeriodEnd')::timestamptz,
    nullif(p_subscription->>'trialStart', '')::timestamptz,
    nullif(p_subscription->>'trialEnd', '')::timestamptz,
    (p_subscription->>'cancelAtPeriodEnd')::boolean,
    nullif(p_subscription->>'canceledAt', '')::timestamptz,
    nullif(p_subscription->>'startedAt', '')::timestamptz,
    nullif(p_subscription->>'endsAt', '')::timestamptz,
    nullif(p_subscription->>'endedAt', '')::timestamptz,
    nullif(p_subscription->>'seats', '')::integer,
    nullif(p_subscription->>'pendingProductId', ''),
    nullif(p_subscription->>'pendingAppliesAt', '')::timestamptz,
    coalesce(p_subscription->'metadata', '{}'::jsonb),
    (p_subscription->>'providerUpdatedAt')::timestamptz,
    now()
  )
  on conflict (user_id) do update set
    provider_subscription_id = excluded.provider_subscription_id,
    provider_customer_id = excluded.provider_customer_id,
    provider_product_id = excluded.provider_product_id,
    product_name = excluded.product_name,
    status = excluded.status,
    amount = excluded.amount,
    currency = excluded.currency,
    recurring_interval = excluded.recurring_interval,
    recurring_interval_count = excluded.recurring_interval_count,
    current_period_start = excluded.current_period_start,
    current_period_end = excluded.current_period_end,
    trial_start = excluded.trial_start,
    trial_end = excluded.trial_end,
    cancel_at_period_end = excluded.cancel_at_period_end,
    canceled_at = excluded.canceled_at,
    started_at = excluded.started_at,
    ends_at = excluded.ends_at,
    ended_at = excluded.ended_at,
    seats = excluded.seats,
    pending_product_id = excluded.pending_product_id,
    pending_applies_at = excluded.pending_applies_at,
    metadata = excluded.metadata,
    provider_updated_at = excluded.provider_updated_at,
    synced_at = now()
  where public.billing_subscriptions.provider_updated_at <= excluded.provider_updated_at;

  return true;
end;
$$;

revoke all on function public.process_billing_subscription_event(
  text, text, text, timestamptz, jsonb, uuid, jsonb, jsonb
) from public, anon, authenticated;
grant execute on function public.process_billing_subscription_event(
  text, text, text, timestamptz, jsonb, uuid, jsonb, jsonb
) to service_role;
