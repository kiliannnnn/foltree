import type { APIHandler } from '@solidjs/start/server';
import type {
	BillingMetadata,
	BillingProduct,
	BillingProductKind,
	BillingProductPlacement,
	BillingProviderCapabilities,
	BillingProviderName,
	BillingPurchaseSummary as SharedPurchaseSummary,
} from 'types';

export type {
	BillingMetadata,
	BillingProductKind,
	BillingProductPlacement,
	BillingProviderCapabilities,
	BillingProviderName,
};

export interface BillingProductQuery {
	placement?: BillingProductPlacement;
}

export interface BillingPurchaseSummary extends Omit<SharedPurchaseSummary, 'trialEndsAt'> {
	trialEndsAt?: Date;
}

export interface BillingProductView extends BillingProduct {
	checkoutProductIds: string[];
}

export interface BillingCatalogEntry {
	slug: string;
	name: string;
	description?: string;
	kind: BillingProductKind;
	providerProductIds?: Partial<Record<BillingProviderName, string>> & { default?: string };
}

export interface BillingProvider {
	name: BillingProviderName;
	label: string;
	enabled: boolean;
	capabilities: BillingProviderCapabilities;
	products: (query?: BillingProductQuery) => Promise<BillingProductView[]>;
	purchaseSummary: (checkoutId: string) => Promise<BillingPurchaseSummary | null>;
	checkout: APIHandler;
	portal: APIHandler;
	webhooks: APIHandler;
}
