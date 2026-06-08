import { Polar } from '@polar-sh/sdk';
import { validateEvent } from '@polar-sh/sdk/webhooks';
import type { APIRoute } from 'astro';

import { resolveBillingProductIds } from './catalog';
import { buildBillingProductView, sortBillingProducts } from './products';
import { getBillingPortalUrl, getBillingReturnUrl, getBillingServerName, getBillingSuccessUrl, resolveBillingUrl } from './runtime';
import type { BillingProvider, BillingProductPlacement, BillingProductView, BillingPurchaseSummary } from './types';

function getPolarAccessToken() {
	return import.meta.env.POLAR_ACCESS_TOKEN ?? '';
}

function getPolarWebhookSecret() {
	return import.meta.env.POLAR_WEBHOOK_SECRET ?? '';
}

function getPolarClient() {
	return new Polar({
		accessToken: getPolarAccessToken(),
		server: getBillingServerName(),
	});
}

async function listPolarProducts(query?: { placement?: BillingProductPlacement }): Promise<BillingProductView[]> {
	const accessToken = getPolarAccessToken();
	if (!accessToken) {
		return [];
	}

	const polar = getPolarClient();
	const placement = query?.placement;
	const iterator = await polar.products.list({
		isArchived: false,
		limit: 100,
		metadata: placement
			? {
				surface: [placement, 'both'],
			}
			: undefined,
	});

	const products: BillingProductView[] = [];
	for await (const page of iterator) {
		for (const product of page.result.items) {
			const mappedProduct = buildBillingProductView(product);
			if (!placement || mappedProduct.placement === placement || mappedProduct.placement === 'both') {
				products.push(mappedProduct);
			}
		}
	}

	return sortBillingProducts(products);
}

function getCheckoutSuccessUrl(successUrl: string) {
	const [urlWithoutHash, hash] = successUrl.split('#', 2);
	const checkoutIdPattern = /([?&]checkout_id=)[^&]*/;
	const urlWithCheckoutId = checkoutIdPattern.test(urlWithoutHash)
		? urlWithoutHash.replace(checkoutIdPattern, '$1{CHECKOUT_ID}')
		: `${urlWithoutHash}${urlWithoutHash.includes('?') ? '&' : '?'}checkout_id={CHECKOUT_ID}`;

	if (hash) {
		return `${urlWithCheckoutId}#${hash}`;
	}

	return urlWithCheckoutId;
}

async function getPolarPurchaseSummary(checkoutId: string): Promise<BillingPurchaseSummary | null> {
	if (!getPolarAccessToken() || !checkoutId) {
		return null;
	}

	try {
		const checkout = await getPolarClient().checkouts.get({ id: checkoutId });
		if (checkout.status !== 'succeeded' && checkout.status !== 'confirmed') {
			return null;
		}

		const product = checkout.product;
		if (!product) {
			return null;
		}

		const surface = checkout.metadata.surface;
		const configuredKind = checkout.metadata.kind;
		const purchaseType: BillingPurchaseSummary['purchaseType'] =
			surface === 'tip'
				? 'tip'
				: product.isRecurring
					? 'subscription'
					: configuredKind === 'digital' || configuredKind === 'physical' || configuredKind === 'service'
						? configuredKind
						: 'product';

		return {
			checkoutId: checkout.id,
			productName: product.name,
			productDescription: product.description ?? undefined,
			purchaseType,
			totalAmount: checkout.totalAmount,
			currency: checkout.currency,
			customerEmail: checkout.customerEmail ?? undefined,
			trialEndsAt: checkout.trialEnd ?? undefined,
		};
	} catch (error) {
		console.error('Unable to retrieve Polar checkout summary.', { checkoutId, error });
		return null;
	}
}

function readJsonObject(value: string | null) {
	if (!value) {
		return undefined;
	}

	try {
		const parsed = JSON.parse(value);
		if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
			return parsed as Record<string, unknown>;
		}
	} catch {
		return undefined;
	}

	return undefined;
}

function buildPolarCheckoutRoute(): APIRoute {
	return async (context) => {
		const accessToken = getPolarAccessToken();
		if (!accessToken) {
			return new Response('Polar is not configured. Set POLAR_ACCESS_TOKEN first.', { status: 503 });
		}

		const url = new URL(context.request.url);
		const productRefs = url.searchParams.getAll('items');
		const directProducts = url.searchParams.getAll('products');
		const resolvedProducts = directProducts.length > 0
			? directProducts
			: resolveBillingProductIds('polar', productRefs);

		if (resolvedProducts.length === 0) {
			return new Response('No billing products were configured for this checkout.', { status: 400 });
		}

		const customerExternalId = url.searchParams.get('customerExternalId') ?? context.locals.sb_user?.id;
		const customerEmail = url.searchParams.get('customerEmail') ?? context.locals.sb_user?.email;
		const customerName = url.searchParams.get('customerName') ?? context.locals.sb_user?.name;
		const configuredSuccessUrl = url.searchParams.get('successUrl');
		const successUrl = getCheckoutSuccessUrl(
			configuredSuccessUrl
				? resolveBillingUrl(configuredSuccessUrl, url, '/success')
				: getBillingSuccessUrl(url),
		);
		const returnUrl = url.searchParams.get('returnUrl') ?? getBillingReturnUrl(url);
		const amountParam = url.searchParams.get('amount');
		const amountInMajorUnits = amountParam ? Number.parseFloat(amountParam) : undefined;
		const amount = amountInMajorUnits === undefined ? undefined : Math.round(amountInMajorUnits * 100);
		if (amountParam && (!Number.isFinite(amountInMajorUnits) || (amount ?? 0) < 1)) {
			return new Response('Amount must be a positive number.', { status: 400 });
		}
		const seatsParam = url.searchParams.get('seats');
		const seats = seatsParam ? Number.parseInt(seatsParam, 10) : undefined;
		if (seatsParam && (!Number.isInteger(seats) || (seats ?? 0) < 1)) {
			return new Response('Seats must be a positive integer.', { status: 400 });
		}
		const customerBillingAddress = readJsonObject(url.searchParams.get('customerBillingAddress'));
		const customerMetadata = readJsonObject(url.searchParams.get('customerMetadata'));
		const metadata = readJsonObject(url.searchParams.get('metadata'));
		const customerIpAddress = url.searchParams.get('customerIpAddress') ?? undefined;
		const customerTaxId = url.searchParams.get('customerTaxId') ?? undefined;
		const discountId = url.searchParams.get('discountId') ?? undefined;
		const allowDiscountCodes = url.searchParams.get('allowDiscountCodes');

		const polar = getPolarClient();
		try {
			const checkout = await polar.checkouts.create({
				products: resolvedProducts,
				successUrl,
				returnUrl,
				externalCustomerId: customerExternalId ?? undefined,
				customerEmail: customerEmail ?? undefined,
				customerName: customerName ?? undefined,
				customerBillingAddress: customerBillingAddress as never,
				customerIpAddress,
				customerTaxId,
				customerMetadata: customerMetadata as never,
				metadata: metadata as never,
				discountId,
				allowDiscountCodes: allowDiscountCodes ? allowDiscountCodes === 'true' : undefined,
				amount,
				seats,
			});

			return Response.redirect(checkout.url);
		} catch (error) {
			console.error('Unable to create Polar checkout session.', {
				error,
				products: resolvedProducts,
				amount,
				seats,
			});
			return new Response('Unable to create the Polar checkout session.', { status: 502 });
		}
	};
}

function buildPolarPortalRoute(): APIRoute {
	return async (context) => {
		const accessToken = getPolarAccessToken();
		if (!accessToken) {
			return new Response('Polar is not configured. Set POLAR_ACCESS_TOKEN first.', { status: 503 });
		}

		const url = new URL(context.request.url);
		const portalCustomer = context.locals.sb_user;
		const externalCustomerId = url.searchParams.get('customerExternalId') ?? portalCustomer?.id;
		const returnUrl = url.searchParams.get('returnUrl') ?? getBillingPortalUrl(url);

		if (!externalCustomerId) {
			return new Response('Missing customer identity. Provide customerExternalId or sign in first.', { status: 400 });
		}

		const polar = getPolarClient();
		try {
			const customerSession = await polar.customerSessions.create({
				externalCustomerId,
				returnUrl,
			});

			return Response.redirect(customerSession.customerPortalUrl);
		} catch {
			return new Response('Unable to create a Polar customer session.', { status: 502 });
		}
	};
}

function buildPolarWebhookRoute(): APIRoute {
	if (!getPolarWebhookSecret()) {
		return async () => {
			return new Response('Polar webhooks are not configured. Set POLAR_WEBHOOK_SECRET first.', { status: 503 });
		};
	}

	return async (context) => {
		const webhookSecret = getPolarWebhookSecret();
		const body = await context.request.text();
		const headers = Object.fromEntries(context.request.headers.entries());

		try {
			validateEvent(body, headers, webhookSecret);
			return new Response(null, { status: 200 });
		} catch {
			return new Response('Invalid Polar webhook signature or payload.', { status: 400 });
		}
	};
}

export function createPolarBillingProvider(): BillingProvider {
	const accessToken = getPolarAccessToken();
	const configured = accessToken.length > 0;

	return {
		name: 'polar',
		label: 'Polar',
		enabled: configured,
		capabilities: {
			subscriptions: true,
			digitalGoods: true,
			physicalGoods: true,
			usageBasedBilling: true,
			customerPortal: true,
			webhooks: true,
		},
		products: listPolarProducts,
		purchaseSummary: getPolarPurchaseSummary,
		checkout: buildPolarCheckoutRoute(),
		portal: buildPolarPortalRoute(),
		webhooks: buildPolarWebhookRoute(),
	};
}
