import type { BillingMetadata, BillingProductKind, BillingProductPlacement, BillingProductView } from './types';

function readString(value: unknown) {
	return typeof value === 'string' ? value : undefined;
}

function readBoolean(value: unknown) {
	if (typeof value === 'boolean') {
		return value;
	}

	if (typeof value === 'string') {
		return value.toLowerCase() === 'true';
	}

	return undefined;
}

function readNumber(value: unknown) {
	if (typeof value === 'number' && Number.isFinite(value)) {
		return value;
	}

	if (typeof value === 'string') {
		const parsed = Number.parseFloat(value);
		return Number.isFinite(parsed) ? parsed : undefined;
	}

	return undefined;
}

function readMetadataString(metadata: BillingMetadata, key: string) {
	return readString(metadata[key]);
}

function readMetadataBoolean(metadata: BillingMetadata, key: string) {
	return readBoolean(metadata[key]);
}

function readMetadataNumber(metadata: BillingMetadata, key: string) {
	return readNumber(metadata[key]);
}

export function getBillingProductPlacement(metadata: BillingMetadata, isRecurring: boolean): BillingProductPlacement {
	const rawPlacement = readMetadataString(metadata, 'surface') ?? readMetadataString(metadata, 'placement');
	if (rawPlacement === 'pricing' || rawPlacement === 'catalog' || rawPlacement === 'tip' || rawPlacement === 'both') {
		return rawPlacement;
	}

	return isRecurring ? 'pricing' : 'catalog';
}

export function getBillingProductKind(metadata: BillingMetadata, isRecurring: boolean): BillingProductKind {
	const rawKind = readMetadataString(metadata, 'kind');
	if (rawKind === 'subscription' || rawKind === 'digital' || rawKind === 'physical' || rawKind === 'usage' || rawKind === 'service') {
		return rawKind;
	}

	return isRecurring ? 'subscription' : 'digital';
}

export function getBillingProductSortOrder(metadata: BillingMetadata) {
	return readMetadataNumber(metadata, 'sort') ?? readMetadataNumber(metadata, 'order') ?? 0;
}

export function getBillingProductFeatured(metadata: BillingMetadata) {
	return readMetadataBoolean(metadata, 'featured') ?? false;
}

export function getBillingProductCtaLabel(metadata: BillingMetadata, placement: BillingProductPlacement, hasTrial = false) {
	return readMetadataString(metadata, 'cta') ?? (placement === 'pricing' ? (hasTrial ? 'Start free trial' : 'Choose plan') : 'Buy now');
}

function formatCurrency(amountInMinorUnits: number, currency: string) {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency,
		maximumFractionDigits: 0,
	}).format(amountInMinorUnits / 100);
}

function getCurrentPrice(product: {
	prices: Array<{
		amountType: string;
		priceCurrency: string;
		priceAmount?: number;
		unitAmount?: string;
		isArchived?: boolean;
		seatTiers?: {
			minimumSeats: number;
			tiers: Array<{ minSeats: number; pricePerSeat: number }>;
		};
		minimumAmount?: number;
		maximumAmount?: number | null;
		presetAmount?: number | null;
	}>;
}) {
	return product.prices.find((price) => !price.isArchived);
}

function getPriceAmount(product: Parameters<typeof getCurrentPrice>[0]) {
	const currentPrice = getCurrentPrice(product);
	if (!currentPrice) return null;
	if (currentPrice.amountType === 'free') return 0;
	if (currentPrice.amountType === 'custom') return currentPrice.presetAmount ?? currentPrice.minimumAmount ?? null;
	if (currentPrice.amountType === 'fixed' && typeof currentPrice.priceAmount === 'number') return currentPrice.priceAmount;
	if (currentPrice.amountType === 'metered_unit' && currentPrice.unitAmount) {
		const unitAmount = Number.parseFloat(currentPrice.unitAmount);
		return Number.isFinite(unitAmount) ? unitAmount : null;
	}
	if (currentPrice.amountType === 'seat_based' && currentPrice.seatTiers) {
		const firstTier = currentPrice.seatTiers.tiers[0];
		return firstTier ? firstTier.pricePerSeat * currentPrice.seatTiers.minimumSeats : null;
	}
	return null;
}

function getTrialLabel(trialInterval: string | null, trialIntervalCount: number | null) {
	if (!trialInterval || !trialIntervalCount || trialIntervalCount < 1) return undefined;
	const interval = trialIntervalCount === 1 ? trialInterval : `${trialInterval}s`;
	return `${trialIntervalCount} ${interval} free`;
}

export function getBillingProductPriceLabel(product: {
	isRecurring: boolean;
	recurringInterval: string | null;
	prices: Array<{
		amountType: string;
		priceCurrency: string;
		priceAmount?: number;
		unitAmount?: string;
		isArchived?: boolean;
	}>;
}) {
	const currentPrice = getCurrentPrice(product);
	if (!currentPrice) {
		return product.isRecurring ? 'Contact sales' : 'Free';
	}

	if (currentPrice.amountType === 'free') {
		return 'Free';
	}

	if (currentPrice.amountType === 'custom') {
		return 'Pay what you want';
	}

	if (currentPrice.amountType === 'fixed' && typeof currentPrice.priceAmount === 'number') {
		const recurringSuffix = product.isRecurring && product.recurringInterval ? ` / ${product.recurringInterval}` : '';
		return `${formatCurrency(currentPrice.priceAmount, currentPrice.priceCurrency)}${recurringSuffix}`;
	}

	if (currentPrice.amountType === 'seat_based') {
		return 'Seat-based pricing';
	}

	if (currentPrice.amountType === 'metered_unit' && typeof currentPrice.unitAmount === 'string') {
		const parsedAmount = Number.parseInt(currentPrice.unitAmount, 10);
		return Number.isFinite(parsedAmount) ? `${formatCurrency(parsedAmount, currentPrice.priceCurrency)} / unit` : 'Usage-based pricing';
	}

	return product.isRecurring ? 'Recurring pricing' : 'One-time price';
}

export function buildBillingProductView(product: {
	id: string;
	name: string;
	description: string | null;
	metadata: Record<string, string | number | boolean>;
	isRecurring: boolean;
	recurringInterval: string | null;
	trialInterval: string | null;
	trialIntervalCount: number | null;
	prices: Array<{
		amountType: string;
		priceCurrency: string;
		priceAmount?: number;
		unitAmount?: string;
		isArchived?: boolean;
		seatTiers?: {
			minimumSeats: number;
			tiers: Array<{ minSeats: number; pricePerSeat: number }>;
		};
		minimumAmount?: number;
		maximumAmount?: number | null;
		presetAmount?: number | null;
	}>;
	medias?: Array<{ publicUrl: string; name: string; mimeType: string; isUploaded: boolean }>;
}): BillingProductView {
	const placement = getBillingProductPlacement(product.metadata, product.isRecurring);
	const kind = getBillingProductKind(product.metadata, product.isRecurring);
	const badge = readMetadataString(product.metadata, 'badge');
	const seatBased = product.prices.some((price) => !price.isArchived && price.amountType === 'seat_based');
	const currentPrice = getCurrentPrice(product);
	const trialLabel = getTrialLabel(product.trialInterval, product.trialIntervalCount);

	return {
		id: product.id,
		name: product.name,
		description: product.description ?? undefined,
		kind,
		placement,
		featured: getBillingProductFeatured(product.metadata),
		sortOrder: getBillingProductSortOrder(product.metadata),
		priceLabel: getBillingProductPriceLabel(product),
		ctaLabel: getBillingProductCtaLabel(product.metadata, placement, Boolean(trialLabel)),
		checkoutProductIds: [product.id],
		metadata: product.metadata,
		badges: [kind, placement, ...(badge ? [badge] : [])],
		recurring: product.isRecurring,
		seatBased,
		priceAmount: getPriceAmount(product),
		priceCurrency: currentPrice?.priceCurrency ?? null,
		trialLabel,
		customPrice: currentPrice?.amountType === 'custom' && typeof currentPrice.minimumAmount === 'number'
			? {
				minimumAmount: currentPrice.minimumAmount,
				maximumAmount: currentPrice.maximumAmount ?? null,
				presetAmount: currentPrice.presetAmount ?? null,
			}
			: undefined,
		images: (product.medias ?? [])
			.filter((media) => media.isUploaded && media.mimeType.startsWith('image/') && media.publicUrl)
			.map((media) => ({ url: media.publicUrl, alt: media.name || product.name })),
	};
}

export function sortBillingProducts(products: BillingProductView[]) {
	return [...products].sort((left, right) => {
		if (left.featured !== right.featured) {
			return left.featured ? -1 : 1;
		}

		if (left.sortOrder !== right.sortOrder) {
			return left.sortOrder - right.sortOrder;
		}

		return left.name.localeCompare(right.name);
	});
}
