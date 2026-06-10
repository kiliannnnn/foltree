import { supabase } from 'core';
import type {
  BillingCancelSubscriptionRequest,
  BillingChangePlanRequest,
  BillingProductCheckoutRequest,
  BillingProductsResponse,
  BillingSessionResponse,
  BillingSubscribeRequest,
  BillingSubscriptionResponse,
  BillingTipCheckoutRequest,
} from 'types';

const API_BASE = ((import.meta as any).env?.VITE_API_BASE ?? 'http://localhost:3000').replace(/\/$/, '');

export class BillingRequestError extends Error {
  constructor(public readonly status: number, public readonly code: string, message: string) {
    super(message);
  }
}

export async function hasSession() {
  return Boolean((await supabase?.auth.getSession())?.data.session);
}

async function billingRequest<T>(path: string, init?: RequestInit, authenticated = false): Promise<T> {
  const token = (await supabase?.auth.getSession())?.data.session?.access_token;
  if (authenticated && !token) {
    throw new BillingRequestError(401, 'authentication_required', 'Authentication is required.');
  }
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const responseBody = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new BillingRequestError(response.status, responseBody.code ?? 'billing_error',
      responseBody.message ?? `Billing request failed with status ${response.status}.`);
  }
  return responseBody as T;
}

export function getBillingProducts(placement: 'pricing' | 'catalog' | 'tip') {
  return billingRequest<BillingProductsResponse>(`/billing/products?placement=${placement}`);
}

export function createProductCheckout(input: BillingProductCheckoutRequest) {
  return billingRequest<BillingSessionResponse>('/billing/products/checkout', {
    method: 'POST', body: JSON.stringify(input),
  });
}

export function createTipCheckout(input: BillingTipCheckoutRequest) {
  return billingRequest<BillingSessionResponse>('/billing/tips/checkout', {
    method: 'POST', body: JSON.stringify(input),
  });
}

export function getSubscription() {
  return billingRequest<BillingSubscriptionResponse>('/billing/subscription', undefined, true);
}

export function subscribe(input: BillingSubscribeRequest) {
  return billingRequest<BillingSessionResponse>('/billing/subscription/subscribe', {
    method: 'POST', body: JSON.stringify(input),
  }, true);
}

export function changePlan(input: BillingChangePlanRequest) {
  return billingRequest<BillingSubscriptionResponse>('/billing/subscription/change', {
    method: 'POST', body: JSON.stringify(input),
  }, true);
}

export function cancelSubscription(input: BillingCancelSubscriptionRequest = {}) {
  return billingRequest<BillingSubscriptionResponse>('/billing/subscription/cancel', {
    method: 'POST', body: JSON.stringify(input),
  }, true);
}

export function resumeSubscription() {
  return billingRequest<BillingSubscriptionResponse>('/billing/subscription/resume', {
    method: 'POST', body: '{}',
  }, true);
}

export function createBillingPortal() {
  return billingRequest<BillingSessionResponse>('/billing/subscription/portal', {
    method: 'POST', body: JSON.stringify({}),
  }, true);
}
