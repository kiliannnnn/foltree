import type { APIEvent, APIHandler } from '@solidjs/start/server';
import type {
	BillingProduct,
	BillingProductsResponse,
	BillingPurchaseSummary as SharedPurchaseSummary,
	BillingSessionResponse,
} from 'types';
import { getBillingReturnUrl, getBillingSuccessUrl } from './runtime';
import type { BillingProvider, BillingProductView } from './types';

export function billingApiBase() {
	return (import.meta.env.API_BASE ?? import.meta.env.PUBLIC_API_BASE ?? 'http://localhost:3000').replace(/\/$/, '');
}

export async function billingAccessToken(event: APIEvent) {
	const { data } = (await event.locals.supabase?.auth.getSession()) ?? { data: { session: null } };
	return data.session?.access_token;
}

export async function billingApi<T>(
	path: string,
	init?: RequestInit,
	token?: string,
): Promise<T> {
	const response = await fetch(`${billingApiBase()}${path}`, {
		...init,
		headers: {
			'content-type': 'application/json',
			...(token ? { authorization: `Bearer ${token}` } : {}),
			...init?.headers,
		},
	});
	if (!response.ok) {
		const error = await response.json().catch(() => ({ message: 'Billing request failed.' }));
		throw Object.assign(new Error(error.message), { status: response.status, billing: error });
	}
	return response.json() as Promise<T>;
}

function redirectSession(session: BillingSessionResponse) {
	return Response.redirect(session.url, 303);
}

export function majorAmountToMinor(value: string) {
	const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
	if (!match) throw new Error('Use a positive amount with at most two decimal places.');
	const whole = Number(match[1]);
	const fraction = Number((match[2] ?? '').padEnd(2, '0'));
	const amount = whole * 100 + fraction;
	if (!Number.isSafeInteger(amount) || amount <= 0) {
		throw new Error('The tip amount is invalid.');
	}
	return amount;
}

const checkout: APIHandler = async (event: APIEvent) => {
	try {
		const url = new URL(event.request.url);
		const productIds = url.searchParams.getAll('products');
		if (productIds.length === 0) return new Response('A product is required.', { status: 400 });
		const successUrl = new URL(url.searchParams.get('successUrl') ?? getBillingSuccessUrl(url), url.origin).toString();
		const returnUrl = getBillingReturnUrl(url);
		const amount = url.searchParams.get('amount');
		const metadata = JSON.parse(url.searchParams.get('metadata') ?? '{}') as Record<string, unknown>;
		const products = await billingApi<BillingProductsResponse>(
			`/billing/products?placement=${metadata.surface === 'tip' ? 'tip' : 'catalog'}`,
		);
		const selected = products.products.find((product) => productIds.includes(product.id));

		if (metadata.surface === 'tip') {
			if (!amount) return new Response('A tip amount is required.', { status: 400 });
			return redirectSession(await billingApi('/billing/tips/checkout', {
				method: 'POST',
				body: JSON.stringify({
					productId: productIds[0],
					amount: majorAmountToMinor(amount),
					successUrl,
					returnUrl,
				}),
			}));
		}

		if (!selected) {
			const plans = await billingApi<BillingProductsResponse>('/billing/products?placement=pricing');
			const plan = plans.products.find((product) => productIds.includes(product.id));
			if (!plan) return new Response('The product is unavailable.', { status: 400 });
			const token = await billingAccessToken(event);
			if (!token) {
				const signIn = new URL('/signin', url.origin);
				signIn.searchParams.set('returnTo', url.pathname + url.search);
				return Response.redirect(signIn, 303);
			}
			return redirectSession(await billingApi('/billing/subscription/subscribe', {
				method: 'POST',
				body: JSON.stringify({ planId: plan.id, successUrl, returnUrl }),
			}, token));
		}

		return redirectSession(await billingApi('/billing/products/checkout', {
			method: 'POST',
			body: JSON.stringify({ productIds, successUrl, returnUrl }),
		}));
	} catch (error) {
		console.error('Billing checkout proxy failed.', error);
		return new Response(error instanceof Error ? error.message : 'Billing checkout failed.', { status: 502 });
	}
};

const portal: APIHandler = async (event: APIEvent) => {
	const token = await billingAccessToken(event);
	if (!token) return new Response('Authentication is required.', { status: 401 });
	try {
		return redirectSession(await billingApi('/billing/subscription/portal', {
			method: 'POST',
			body: JSON.stringify({ returnUrl: getBillingReturnUrl(new URL(event.request.url)) }),
		}, token));
	} catch (error) {
		return new Response(error instanceof Error ? error.message : 'Unable to open billing portal.', { status: 502 });
	}
};

export function createServerBillingProvider(): BillingProvider {
	return {
		name: 'polar',
		label: 'Polar via Galaxy API',
		enabled: true,
		capabilities: {
			subscriptions: true, digitalGoods: true, physicalGoods: true,
			usageBasedBilling: true, customerPortal: true, webhooks: true,
		},
		products: async (query) => {
			const placement = query?.placement ? `?placement=${query.placement}` : '';
			const result = await billingApi<BillingProductsResponse>(`/billing/products${placement}`);
			return result.products.map((product: BillingProduct): BillingProductView => ({
				...product,
				checkoutProductIds: [product.id],
			}));
		},
		purchaseSummary: async (checkoutId) => {
			try {
				const purchase = await billingApi<SharedPurchaseSummary>(`/billing/checkouts/${encodeURIComponent(checkoutId)}/status`);
				return { ...purchase, trialEndsAt: purchase.trialEndsAt ? new Date(purchase.trialEndsAt) : undefined };
			} catch {
				return null;
			}
		},
		checkout,
		portal,
		webhooks: async () => new Response('Webhooks are handled by the Galaxy API.', { status: 410 }),
	};
}
