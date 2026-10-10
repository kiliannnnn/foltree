import { Polar } from '@polar-sh/sdk';
import { validateEvent } from '@polar-sh/sdk/webhooks';
import type {
  BillingProduct,
  BillingProductPlacement,
  BillingProviderCapabilities,
  BillingProviderName,
  BillingPurchaseSummary,
  BillingStatus,
  BillingSubscription,
} from 'types';
import { BillingError } from './errors';
import { mapPolarProduct, sortBillingProducts } from './products';
import type { BillingProvider, BillingUser, BillingWebhookEvent, CheckoutOptions } from './types';

const disabledCapabilities: BillingProviderCapabilities = {
  subscriptions: false, digitalGoods: false, physicalGoods: false,
  usageBasedBilling: false, customerPortal: false, webhooks: false,
};
const polarCapabilities: BillingProviderCapabilities = {
  subscriptions: true, digitalGoods: true, physicalGoods: true,
  usageBasedBilling: true, customerPortal: true, webhooks: true,
};
const subscriptionEvents = new Set([
  'subscription.created', 'subscription.updated', 'subscription.active',
  'subscription.past_due', 'subscription.canceled', 'subscription.uncanceled',
  'subscription.revoked',
]);

function configuredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value || value === name || value.startsWith('YOUR_')) return undefined;
  return value;
}

function date(value: Date | string | null | undefined) {
  return value ? new Date(value).toISOString() : null;
}

function mapSubscription(value: any): BillingSubscription & { customerId: string } {
  return {
    id: value.id,
    provider: 'polar',
    customerId: value.customerId,
    productId: value.productId,
    productName: value.product?.name ?? 'Subscription',
    status: value.status,
    amount: value.amount,
    currency: value.currency,
    recurringInterval: value.recurringInterval,
    recurringIntervalCount: value.recurringIntervalCount,
    currentPeriodStart: date(value.currentPeriodStart)!,
    currentPeriodEnd: date(value.currentPeriodEnd)!,
    trialStart: date(value.trialStart),
    trialEnd: date(value.trialEnd),
    cancelAtPeriodEnd: value.cancelAtPeriodEnd,
    canceledAt: date(value.canceledAt),
    startedAt: date(value.startedAt),
    endsAt: date(value.endsAt),
    endedAt: date(value.endedAt),
    seats: value.seats ?? null,
    pendingChange: value.pendingUpdate
      ? { productId: value.pendingUpdate.productId, appliesAt: date(value.pendingUpdate.appliesAt)! }
      : null,
    updatedAt: date(value.modifiedAt ?? value.createdAt)!,
  };
}

function allowedOrigins() {
  return new Set(
    (configuredEnv('CORS_ALLOWED_ORIGINS') ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  );
}

function isDevelopmentOrigin(url: URL) {
  return process.env.NODE_ENV !== 'production'
    && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}

export function validateBillingReturnUrl(value?: string) {
  if (!value) return undefined;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new BillingError(400, 'invalid_return_url', 'The return URL is invalid.');
  }
  if (!['https:', 'http:'].includes(url.protocol)) {
    throw new BillingError(400, 'invalid_return_url', 'Billing return URLs must use HTTP or HTTPS.');
  }
  if (!allowedOrigins().has(url.origin) && !isDevelopmentOrigin(url)) {
    throw new BillingError(400, 'return_origin_not_allowed', 'The return URL origin is not allowed.');
  }
  return url.toString();
}

function successUrl(value?: string) {
  const configured = validateBillingReturnUrl(value);
  if (!configured) return undefined;
  const url = new URL(configured);
  url.searchParams.set('checkout_id', '{CHECKOUT_ID}');
  return url.toString().replace('%7BCHECKOUT_ID%7D', '{CHECKOUT_ID}');
}

export class PolarBillingProvider implements BillingProvider {
  private readonly client: Polar;

  constructor() {
    this.client = new Polar({
      accessToken: process.env.POLAR_ACCESS_TOKEN ?? '',
      server: process.env.POLAR_SERVER === 'sandbox' ? 'sandbox' : 'production',
    });
  }

  status(): BillingStatus {
    const enabled = Boolean(configuredEnv('POLAR_ACCESS_TOKEN'));
    return { provider: enabled ? 'polar' : 'none', label: enabled ? 'Polar' : 'Billing disabled',
      persistenceReady: false,
      enabled, capabilities: enabled ? polarCapabilities : disabledCapabilities };
  }

  private assertEnabled() {
    if (!this.status().enabled) throw new BillingError(503, 'billing_unavailable', 'Billing is not configured.', true);
  }

  async listProducts(placement?: BillingProductPlacement): Promise<BillingProduct[]> {
    if (!this.status().enabled) return [];
    const iterator = await this.client.products.list({ isArchived: false, limit: 100 });
    const products: BillingProduct[] = [];
    for await (const page of iterator) {
      for (const product of page.result.items) {
        const mapped = mapPolarProduct(product);
        if (!placement || mapped.placement === placement || mapped.placement === 'both') products.push(mapped);
      }
    }
    return sortBillingProducts(products);
  }

  private async checkout(productIds: string[], options: CheckoutOptions, extra: Record<string, unknown> = {}) {
    this.assertEnabled();
    const checkout = await this.client.checkouts.create({
      products: productIds,
      successUrl: successUrl(options.successUrl),
      returnUrl: validateBillingReturnUrl(options.returnUrl),
      ...extra,
    } as never);
    return { url: checkout.url };
  }

  createProductCheckout(productIds: string[], options: CheckoutOptions) {
    return this.checkout(productIds, options);
  }

  createTipCheckout(productId: string, amount: number, options: CheckoutOptions) {
    return this.checkout([productId], options, { amount });
  }

  createSubscriptionCheckout(user: BillingUser, planId: string, options: CheckoutOptions) {
    return this.checkout([planId], options, {
      externalCustomerId: user.id,
      customerEmail: user.email,
    });
  }

  async purchaseSummary(checkoutId: string): Promise<BillingPurchaseSummary | null> {
    this.assertEnabled();
    const checkout = await this.client.checkouts.get({ id: checkoutId });
    if (!['succeeded', 'confirmed'].includes(checkout.status) || !checkout.product) return null;
    const kind = checkout.metadata.kind;
    return {
      checkoutId: checkout.id,
      productName: checkout.product.name,
      productDescription: checkout.product.description ?? undefined,
      purchaseType: checkout.metadata.surface === 'tip' ? 'tip' : checkout.product.isRecurring
        ? 'subscription' : ['digital', 'physical', 'service'].includes(String(kind))
          ? kind as 'digital' | 'physical' | 'service' : 'product',
      totalAmount: checkout.totalAmount,
      currency: checkout.currency,
      trialEndsAt: date(checkout.trialEnd) ?? undefined,
    };
  }

  async findSubscription(userId: string) {
    this.assertEnabled();
    const iterator = await this.client.subscriptions.list({
      externalCustomerId: userId,
      limit: 100,
      sorting: ['-started_at'],
    });
    for await (const page of iterator) {
      const current = page.result.items.find((item: any) => item.status !== 'canceled' || !item.endedAt);
      if (current) return mapSubscription(current);
    }
    return null;
  }

  async changePlan(subscriptionId: string, planId: string) {
    this.assertEnabled();
    return mapSubscription(await this.client.subscriptions.update({
      id: subscriptionId,
      subscriptionUpdate: { productId: planId, prorationBehavior: 'prorate' },
    }));
  }

  async cancel(subscriptionId: string, reason?: any, comment?: string) {
    this.assertEnabled();
    return mapSubscription(await this.client.subscriptions.update({
      id: subscriptionId,
      subscriptionUpdate: {
        cancelAtPeriodEnd: true,
        customerCancellationReason: reason,
        customerCancellationComment: comment,
      },
    }));
  }

  async resume(subscriptionId: string) {
    this.assertEnabled();
    return mapSubscription(await this.client.subscriptions.update({
      id: subscriptionId,
      subscriptionUpdate: { cancelAtPeriodEnd: false },
    }));
  }

  async createPortal(userId: string, returnUrl?: string) {
    this.assertEnabled();
    const session = await this.client.customerSessions.create({
      externalCustomerId: userId,
      returnUrl: validateBillingReturnUrl(returnUrl),
    });
    return { url: session.customerPortalUrl };
  }

  validateWebhook(body: string, headers: Record<string, string>): BillingWebhookEvent | null {
    const secret = configuredEnv('POLAR_WEBHOOK_SECRET');
    if (!secret) throw new BillingError(503, 'webhook_unavailable', 'Billing webhooks are not configured.', true);
    const event: any = validateEvent(body, headers, secret);
    if (!subscriptionEvents.has(event.type)) return null;
    const userId = event.data.customer?.externalId;
    if (!userId) throw new BillingError(400, 'missing_customer_owner', 'Subscription customer has no account owner.');
    return {
      id: headers['webhook-id'] ?? `${event.type}:${event.data.id}:${date(event.timestamp)}`,
      type: event.type,
      createdAt: date(event.timestamp)!,
      payload: JSON.parse(body),
      userId,
      customer: { id: event.data.customerId, email: event.data.customer?.email ?? undefined },
      subscription: mapSubscription(event.data),
    };
  }
}

export function createBillingProvider(): BillingProvider {
  return new PolarBillingProvider();
}
