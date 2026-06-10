import type {
  BillingChangePlanRequest,
  BillingProductsResponse,
  BillingSessionResponse,
  BillingSubscribeRequest,
  BillingSubscriptionResponse,
  BillingTipCheckoutRequest,
} from 'types';
import { extensionSupabase } from './auth';

const API_BASE = ((import.meta as any).env?.WXT_PUBLIC_API_BASE ?? 'http://localhost:3000').replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit, authenticated = false): Promise<T> {
  const token = (await extensionSupabase?.auth.getSession())?.data.session?.access_token;
  if (authenticated && !token) throw new Error('Authentication is required.');
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message ?? `Billing request failed with status ${response.status}.`);
  return body as T;
}

export function getBillingProducts(placement: 'pricing' | 'tip') {
  return request<BillingProductsResponse>(`/billing/products?placement=${placement}`);
}
export function createTipCheckout(input: BillingTipCheckoutRequest) {
  return request<BillingSessionResponse>('/billing/tips/checkout', { method: 'POST', body: JSON.stringify(input) });
}
export function getSubscription() {
  return request<BillingSubscriptionResponse>('/billing/subscription', undefined, true);
}
export function subscribe(input: BillingSubscribeRequest) {
  return request<BillingSessionResponse>('/billing/subscription/subscribe', { method: 'POST', body: JSON.stringify(input) }, true);
}
export function changePlan(input: BillingChangePlanRequest) {
  return request<BillingSubscriptionResponse>('/billing/subscription/change', { method: 'POST', body: JSON.stringify(input) }, true);
}
export function cancelSubscription() {
  return request<BillingSubscriptionResponse>('/billing/subscription/cancel', { method: 'POST', body: '{}' }, true);
}
export function resumeSubscription() {
  return request<BillingSubscriptionResponse>('/billing/subscription/resume', { method: 'POST', body: '{}' }, true);
}
export function createPortal() {
  return request<BillingSessionResponse>('/billing/subscription/portal', { method: 'POST', body: '{}' }, true);
}
