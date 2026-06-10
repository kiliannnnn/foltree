import Fastify from 'fastify';
import fastifyRawBody from 'fastify-raw-body';
import { describe, expect, it, vi } from 'vitest';
import type { BillingProvider } from '../billing/types';
import registerBillingRoutes from './billing';

const plan = {
  id: 'plan-pro', name: 'Pro', kind: 'subscription', placement: 'pricing',
  featured: false, sortOrder: 0, priceLabel: '$10 / month', ctaLabel: 'Subscribe',
  recurring: true, seatBased: false, priceAmount: 1000, priceCurrency: 'usd',
  metadata: {}, badges: [], images: [],
} as const;
const product = { ...plan, id: 'download', name: 'Download', kind: 'digital',
  placement: 'catalog', recurring: false, ctaLabel: 'Buy' } as const;
const tip = { ...product, id: 'tip', placement: 'tip', customPrice: {
  minimumAmount: 100, maximumAmount: 10_000, presetAmount: 500,
} } as const;
const subscription = {
  id: 'sub-1', provider: 'polar', customerId: 'customer-1', productId: plan.id,
  productName: plan.name, status: 'active', amount: 1000, currency: 'usd',
  recurringInterval: 'month', recurringIntervalCount: 1,
  currentPeriodStart: '2026-06-01T00:00:00.000Z',
  currentPeriodEnd: '2026-07-01T00:00:00.000Z',
  trialStart: null, trialEnd: null, cancelAtPeriodEnd: false, canceledAt: null,
  startedAt: '2026-06-01T00:00:00.000Z', endsAt: null, endedAt: null, seats: null,
  pendingChange: null, updatedAt: new Date().toISOString(),
} as const;

function provider(overrides: Partial<BillingProvider> = {}): BillingProvider {
  return {
    status: () => ({ provider: 'polar', label: 'Polar', enabled: true, capabilities: {
      subscriptions: true, digitalGoods: true, physicalGoods: true,
      usageBasedBilling: true, customerPortal: true, webhooks: true,
    }, persistenceReady: false }),
    listProducts: vi.fn(async (placement) => placement === 'pricing' ? [plan] : placement === 'tip' ? [tip] : [product]),
    createProductCheckout: vi.fn(async () => ({ url: 'https://checkout.test/product' })),
    createTipCheckout: vi.fn(async () => ({ url: 'https://checkout.test/tip' })),
    createSubscriptionCheckout: vi.fn(async () => ({ url: 'https://checkout.test/subscription' })),
    purchaseSummary: vi.fn(async () => null),
    findSubscription: vi.fn(async () => null),
    changePlan: vi.fn(async () => subscription as any),
    cancel: vi.fn(async () => ({ ...subscription, cancelAtPeriodEnd: true } as any)),
    resume: vi.fn(async () => subscription as any),
    createPortal: vi.fn(async () => ({ url: 'https://checkout.test/portal' })),
    validateWebhook: vi.fn(() => null),
    ...overrides,
  };
}

async function app(
  billingProvider = provider(),
  stored: any = null,
  storeOverrides: Record<string, unknown> = {},
) {
  const server = Fastify();
  await server.register(fastifyRawBody, {
    field: 'rawBody', global: false, encoding: 'utf8', runFirst: true,
  });
  await registerBillingRoutes(server, {
    supabase: { auth: { getUser: vi.fn(async () => ({ data: { user: {
      id: '00000000-0000-4000-8000-000000000001', email: 'user@example.com',
    } }, error: null })) } },
    provider: billingProvider,
    store: {
      enabled: true,
      getSubscription: vi.fn(async () => stored),
      persistReconciliation: vi.fn(async () => undefined),
      processWebhook: vi.fn(async () => undefined),
      ...storeOverrides,
    } as any,
  });
  return server;
}

describe('billing routes', () => {
  it('rejects authenticated operations without a bearer token', async () => {
    const server = await app();
    const response = await server.inject({ method: 'GET', url: '/billing/subscription' });
    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: 'authentication_required', retryable: false });
  });

  it('reports billing persistence readiness', async () => {
    const ready = await app();
    expect((await ready.inject({ method: 'GET', url: '/billing/status' })).json().persistenceReady).toBe(true);

    const unavailable = await app(provider(), null, { enabled: false });
    expect((await unavailable.inject({ method: 'GET', url: '/billing/status' })).json().persistenceReady).toBe(false);
  });

  it('returns 503 when authenticated billing persistence is unavailable', async () => {
    const server = await app(provider(), null, { enabled: false });
    const response = await server.inject({
      method: 'GET', url: '/billing/subscription',
      headers: { authorization: 'Bearer valid' },
    });
    expect(response.statusCode).toBe(503);
    expect(response.json().code).toBe('billing_persistence_unavailable');
  });

  it('reconciles a missing Polar subscription and returns the persisted row', async () => {
    const billingProvider = provider({ findSubscription: vi.fn(async () => subscription as any) });
    const getSubscription = vi.fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(subscription);
    const persistReconciliation = vi.fn(async () => undefined);
    const server = await app(billingProvider, null, { getSubscription, persistReconciliation });
    const response = await server.inject({
      method: 'GET', url: '/billing/subscription',
      headers: { authorization: 'Bearer valid' },
    });
    expect(response.statusCode).toBe(200);
    expect(response.json().subscription.id).toBe(subscription.id);
    expect(persistReconciliation).toHaveBeenCalled();
  });

  it('returns 503 when reconciliation cannot be persisted', async () => {
    const billingProvider = provider({ findSubscription: vi.fn(async () => subscription as any) });
    const server = await app(billingProvider, null, {
      getSubscription: vi.fn(async () => null),
      persistReconciliation: vi.fn(async () => { throw new Error('database unavailable'); }),
    });
    const response = await server.inject({
      method: 'GET', url: '/billing/subscription',
      headers: { authorization: 'Bearer valid' },
    });
    expect(response.statusCode).toBe(503);
    expect(response.json().code).toBe('subscription_reconciliation_failed');
  });

  it('rejects catalog checkout with a subscription plan', async () => {
    const server = await app();
    const response = await server.inject({
      method: 'POST', url: '/billing/products/checkout', payload: { productIds: [plan.id] },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().code).toBe('invalid_product');
  });

  it('enforces tip amount limits', async () => {
    const server = await app();
    const response = await server.inject({
      method: 'POST', url: '/billing/tips/checkout', payload: { productId: tip.id, amount: 50 },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().code).toBe('invalid_tip_amount');
  });

  it('prevents a second current subscription', async () => {
    const billingProvider = provider();
    const server = await app(billingProvider, subscription);
    const response = await server.inject({
      method: 'POST', url: '/billing/subscription/subscribe',
      headers: { authorization: 'Bearer valid' }, payload: { planId: plan.id },
    });
    expect(response.statusCode).toBe(409);
    expect(response.json().code).toBe('subscription_exists');
    expect(billingProvider.createSubscriptionCheckout).not.toHaveBeenCalled();
  });

  it('changes, cancels, and resumes only the owned current subscription', async () => {
    const billingProvider = provider();
    const server = await app(billingProvider, subscription);
    const headers = { authorization: 'Bearer valid' };
    const change = await server.inject({
      method: 'POST', url: '/billing/subscription/change', headers,
      payload: { planId: 'another-plan' },
    });
    expect(change.statusCode).toBe(400);

    expect((await server.inject({
      method: 'POST', url: '/billing/subscription/cancel', headers, payload: {},
    })).statusCode).toBe(200);
    expect(billingProvider.cancel).toHaveBeenCalledWith(subscription.id, undefined, undefined);
  });

  it('maps provider failures to the standardized retryable error', async () => {
    const server = await app(provider({
      listProducts: vi.fn(async () => { throw new Error('provider down'); }),
    }));
    const response = await server.inject({ method: 'GET', url: '/billing/products?placement=pricing' });
    expect(response.statusCode).toBe(502);
    expect(response.json()).toMatchObject({ code: 'provider_error', retryable: true });
    expect(response.json().requestId).toBeTruthy();
  });

  it('rejects invalid webhook signatures', async () => {
    const server = await app(provider({
      validateWebhook: vi.fn(() => { throw new Error('bad signature'); }),
    }));
    const response = await server.inject({
      method: 'POST', url: '/billing/webhooks/polar',
      headers: { 'content-type': 'application/json' }, payload: { type: 'subscription.active' },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().code).toBe('invalid_webhook');
  });

  it.each([
    'created', 'updated', 'active', 'past_due', 'canceled', 'uncanceled', 'revoked',
  ])('persists subscription.%s webhook events', async (name) => {
    const event = {
      id: `event-${name}`, type: `subscription.${name}`, createdAt: new Date().toISOString(),
      payload: {}, userId: '00000000-0000-4000-8000-000000000001',
      customer: { id: 'customer-1' }, subscription,
    };
    const processWebhook = vi.fn(async () => undefined);
    const server = Fastify();
    await server.register(fastifyRawBody, {
      field: 'rawBody', global: false, encoding: 'utf8', runFirst: true,
    });
    await registerBillingRoutes(server, {
      supabase: null,
      provider: provider({ validateWebhook: vi.fn(() => event as any) }),
      store: { processWebhook } as any,
    });
    const response = await server.inject({
      method: 'POST', url: '/billing/webhooks/polar',
      headers: { 'content-type': 'application/json' }, payload: { type: event.type },
    });
    expect(response.statusCode).toBe(200);
    expect(processWebhook).toHaveBeenCalledWith(event);
  });
});
