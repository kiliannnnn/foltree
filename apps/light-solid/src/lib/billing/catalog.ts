import type { BillingCatalogEntry, BillingProviderName } from './types';

export const billingCatalogEntries: BillingCatalogEntry[] = [];

const billingCatalog = defineBillingCatalog(billingCatalogEntries);

export function defineBillingCatalog(entries: BillingCatalogEntry[]) {
	return new Map(entries.map((entry) => [entry.slug, entry] as const));
}

export function resolveBillingProductIds(provider: BillingProviderName, productRefs: string[]) {
	return productRefs.flatMap((productRef) => {
		const catalogEntry = billingCatalog.get(productRef);
		if (!catalogEntry) {
			return [productRef];
		}

		const providerProductId = catalogEntry.providerProductIds?.[provider] ?? catalogEntry.providerProductIds?.default;
		return providerProductId ? [providerProductId] : [];
	});
}

export function hasBillingCatalogEntries() {
	return billingCatalog.size > 0;
}

export function listBillingCatalogEntries() {
	return [...billingCatalog.values()];
}

export function getBillingCatalogEntry(productRef: string) {
	return billingCatalog.get(productRef) ?? null;
}
