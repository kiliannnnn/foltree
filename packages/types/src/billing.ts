export type BillingProviderName = 'none' | 'polar';
export type BillingProductKind = 'subscription' | 'digital' | 'physical' | 'usage' | 'service';
export type BillingProductPlacement = 'pricing' | 'catalog' | 'tip' | 'both';
export type BillingMetadataValue = string | number | boolean;
export type BillingMetadata = Record<string, BillingMetadataValue>;
export type BillingSubscriptionStatus =
  | 'incomplete'
  | 'incomplete_expired'
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'unpaid';

export interface BillingApiError {
  code: string;
  message: string;
  retryable: boolean;
  requestId: string;
}

export interface BillingProviderCapabilities {
  subscriptions: boolean;
  digitalGoods: boolean;
  physicalGoods: boolean;
  usageBasedBilling: boolean;
  customerPortal: boolean;
  webhooks: boolean;
}

export interface BillingStatus {
  provider: BillingProviderName;
  label: string;
  enabled: boolean;
  persistenceReady: boolean;
  capabilities: BillingProviderCapabilities;
}

export interface BillingProduct {
  id: string;
  name: string;
  description?: string;
  kind: BillingProductKind;
  placement: BillingProductPlacement;
  featured: boolean;
  sortOrder: number;
  priceLabel: string;
  ctaLabel: string;
  recurring: boolean;
  seatBased: boolean;
  priceAmount: number | null;
  priceCurrency: string | null;
  trialLabel?: string;
  customPrice?: {
    minimumAmount: number;
    maximumAmount: number | null;
    presetAmount: number | null;
  };
  metadata: BillingMetadata;
  badges: string[];
  images: Array<{ url: string; alt: string }>;
}

export interface BillingProductsResponse {
  status: BillingStatus;
  products: BillingProduct[];
}

export interface BillingProductCheckoutRequest {
  productIds: string[];
  successUrl?: string;
  returnUrl?: string;
  allowDiscountCodes?: boolean;
  discountId?: string;
  metadata?: BillingMetadata;
}

/** @deprecated Use the endpoint-specific checkout request types. */
export interface BillingCheckoutRequest extends BillingProductCheckoutRequest {
  amount?: number;
  seats?: number;
}

export interface BillingTipCheckoutRequest {
  productId: string;
  amount: number;
  successUrl?: string;
  returnUrl?: string;
}

export interface BillingSubscribeRequest {
  planId: string;
  successUrl?: string;
  returnUrl?: string;
}

export interface BillingChangePlanRequest {
  planId: string;
}

export type BillingCancellationReason =
  | 'too_expensive'
  | 'missing_features'
  | 'switched_service'
  | 'unused'
  | 'customer_service'
  | 'low_quality'
  | 'too_complex'
  | 'other';

export interface BillingCancelSubscriptionRequest {
  reason?: BillingCancellationReason;
  comment?: string;
}

export interface BillingPortalRequest {
  returnUrl?: string;
}

export interface BillingSessionResponse {
  url: string;
}

export interface BillingPendingPlanChange {
  productId: string | null;
  appliesAt: string;
}

export interface BillingSubscription {
  id: string;
  provider: BillingProviderName;
  productId: string;
  productName: string;
  status: BillingSubscriptionStatus;
  amount: number;
  currency: string;
  recurringInterval: string;
  recurringIntervalCount: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialStart: string | null;
  trialEnd: string | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  startedAt: string | null;
  endsAt: string | null;
  endedAt: string | null;
  seats: number | null;
  pendingChange: BillingPendingPlanChange | null;
  updatedAt: string;
}

export interface BillingSubscriptionResponse {
  subscription: BillingSubscription | null;
}

export interface BillingPurchaseSummary {
  checkoutId: string;
  productName: string;
  productDescription?: string;
  purchaseType: 'tip' | 'subscription' | 'digital' | 'physical' | 'service' | 'product';
  totalAmount: number;
  currency: string;
  trialEndsAt?: string;
}
