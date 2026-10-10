import type {
  BillingCancellationReason,
  BillingProduct,
  BillingProductPlacement,
  BillingPurchaseSummary,
  BillingStatus,
  BillingSubscription,
} from 'types';

export interface BillingUser {
  id: string;
  email?: string;
}

export interface CheckoutOptions {
  successUrl?: string;
  returnUrl?: string;
}

export interface BillingWebhookEvent {
  id: string;
  type: string;
  createdAt: string;
  payload: unknown;
  userId: string;
  customer: { id: string; email?: string };
  subscription: BillingSubscription & { customerId: string };
}

export interface BillingProvider {
  status(): BillingStatus;
  listProducts(placement?: BillingProductPlacement): Promise<BillingProduct[]>;
  createProductCheckout(
    productIds: string[],
    options: CheckoutOptions,
  ): Promise<{ url: string }>;
  createTipCheckout(
    productId: string,
    amount: number,
    options: CheckoutOptions,
  ): Promise<{ url: string }>;
  createSubscriptionCheckout(
    user: BillingUser,
    planId: string,
    options: CheckoutOptions,
  ): Promise<{ url: string }>;
  purchaseSummary(checkoutId: string): Promise<BillingPurchaseSummary | null>;
  findSubscription(userId: string): Promise<(BillingSubscription & { customerId: string }) | null>;
  changePlan(subscriptionId: string, planId: string): Promise<BillingSubscription & { customerId: string }>;
  cancel(
    subscriptionId: string,
    reason?: BillingCancellationReason,
    comment?: string,
  ): Promise<BillingSubscription & { customerId: string }>;
  resume(subscriptionId: string): Promise<BillingSubscription & { customerId: string }>;
  createPortal(userId: string, returnUrl?: string): Promise<{ url: string }>;
  validateWebhook(body: string, headers: Record<string, string>): BillingWebhookEvent | null;
}
