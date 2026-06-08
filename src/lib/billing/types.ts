import type { APIRoute } from 'astro';

export type BillingProviderName = 'none' | 'polar';
export type BillingProductKind = 'subscription' | 'digital' | 'physical' | 'usage' | 'service';
export type BillingProductPlacement = 'pricing' | 'catalog' | 'tip' | 'both';

export type BillingMetadataValue = string | number | boolean;
export type BillingMetadata = Record<string, BillingMetadataValue>;

export interface BillingCustomerInput {
	externalId?: string;
	email?: string;
	name?: string;
}

export interface BillingAddressInput {
	line1?: string;
	line2?: string;
	postalCode?: string;
	city?: string;
	state?: string;
	country: string;
}

export interface BillingCheckoutInput {
	products: string[];
	seats?: number;
	locale?: string;
	returnUrl?: string;
	successUrl?: string;
	metadata?: BillingMetadata;
	customer?: BillingCustomerInput;
	billingAddress?: BillingAddressInput;
	customerIpAddress?: string;
	allowDiscountCodes?: boolean;
	discountId?: string;
	customerTaxId?: string;
	customerMetadata?: BillingMetadata;
}

export interface BillingPortalInput {
	customer: BillingCustomerInput;
	returnUrl?: string;
}

export interface BillingProductQuery {
	placement?: BillingProductPlacement;
}

export interface BillingPurchaseSummary {
	checkoutId: string;
	productName: string;
	productDescription?: string;
	purchaseType: 'tip' | 'subscription' | 'digital' | 'physical' | 'service' | 'product';
	totalAmount: number;
	currency: string;
	customerEmail?: string;
	trialEndsAt?: Date;
}

export interface BillingProductView {
	id: string;
	name: string;
	description?: string;
	kind: BillingProductKind;
	placement: BillingProductPlacement;
	featured: boolean;
	sortOrder: number;
	priceLabel: string;
	ctaLabel: string;
	checkoutProductIds: string[];
	metadata: BillingMetadata;
	badges: string[];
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
	images: Array<{
		url: string;
		alt: string;
	}>;
}

export interface BillingCatalogEntry {
	slug: string;
	name: string;
	description?: string;
	kind: BillingProductKind;
	providerProductIds?: Partial<Record<BillingProviderName, string>> & { default?: string };
}

export interface BillingProviderCapabilities {
	subscriptions: boolean;
	digitalGoods: boolean;
	physicalGoods: boolean;
	usageBasedBilling: boolean;
	customerPortal: boolean;
	webhooks: boolean;
}

export interface BillingProvider {
	name: BillingProviderName;
	label: string;
	enabled: boolean;
	capabilities: BillingProviderCapabilities;
	products: (query?: BillingProductQuery) => Promise<BillingProductView[]>;
	purchaseSummary: (checkoutId: string) => Promise<BillingPurchaseSummary | null>;
	checkout: APIRoute;
	portal: APIRoute;
	webhooks: APIRoute;
}
