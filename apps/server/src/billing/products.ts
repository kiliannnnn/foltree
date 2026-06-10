import type {
  BillingMetadata,
  BillingProduct,
  BillingProductKind,
  BillingProductPlacement,
} from 'types';

function stringValue(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}

function booleanValue(value: unknown) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return undefined;
}

function numberValue(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function placement(metadata: BillingMetadata, recurring: boolean): BillingProductPlacement {
  const value = stringValue(metadata.surface) ?? stringValue(metadata.placement);
  if (value === 'pricing' || value === 'catalog' || value === 'tip' || value === 'both') {
    return value;
  }
  return recurring ? 'pricing' : 'catalog';
}

function kind(metadata: BillingMetadata, recurring: boolean): BillingProductKind {
  const value = stringValue(metadata.kind);
  if (
    value === 'subscription'
    || value === 'digital'
    || value === 'physical'
    || value === 'usage'
    || value === 'service'
  ) {
    return value;
  }
  return recurring ? 'subscription' : 'digital';
}

function currentPrice(product: any) {
  return product.prices?.find((price: any) => !price.isArchived);
}

function priceAmount(price: any) {
  if (!price) return null;
  if (price.amountType === 'free') return 0;
  if (price.amountType === 'custom') return price.presetAmount ?? price.minimumAmount ?? null;
  if (price.amountType === 'fixed') return price.priceAmount ?? null;
  if (price.amountType === 'metered_unit' && price.unitAmount) {
    const parsed = Number.parseFloat(price.unitAmount);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (price.amountType === 'seat_based' && price.seatTiers) {
    const tier = price.seatTiers.tiers?.[0];
    return tier ? tier.pricePerSeat * price.seatTiers.minimumSeats : null;
  }
  return null;
}

function formatPrice(product: any, price: any) {
  if (!price) return product.isRecurring ? 'Contact sales' : 'Free';
  if (price.amountType === 'free') return 'Free';
  if (price.amountType === 'custom') return 'Pay what you want';
  if (price.amountType === 'seat_based') return 'Seat-based pricing';
  if (price.amountType === 'metered_unit') return 'Usage-based pricing';
  if (price.amountType === 'fixed' && typeof price.priceAmount === 'number') {
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: price.priceCurrency,
      maximumFractionDigits: 0,
    }).format(price.priceAmount / 100);
    return product.isRecurring && product.recurringInterval
      ? `${formatted} / ${product.recurringInterval}`
      : formatted;
  }
  return product.isRecurring ? 'Recurring pricing' : 'One-time price';
}

export function mapPolarProduct(product: any): BillingProduct {
  const metadata = (product.metadata ?? {}) as BillingMetadata;
  const productPlacement = placement(metadata, product.isRecurring);
  const productKind = kind(metadata, product.isRecurring);
  const price = currentPrice(product);
  const trialLabel = product.trialInterval && product.trialIntervalCount
    ? `${product.trialIntervalCount} ${product.trialInterval}${product.trialIntervalCount === 1 ? '' : 's'} free`
    : undefined;
  const badge = stringValue(metadata.badge);

  return {
    id: product.id,
    name: product.name,
    description: product.description ?? undefined,
    kind: productKind,
    placement: productPlacement,
    featured: booleanValue(metadata.featured) ?? false,
    sortOrder: numberValue(metadata.sort) ?? numberValue(metadata.order) ?? 0,
    priceLabel: formatPrice(product, price),
    ctaLabel: stringValue(metadata.cta)
      ?? (productPlacement === 'pricing' ? (trialLabel ? 'Start free trial' : 'Choose plan') : 'Buy now'),
    recurring: product.isRecurring,
    seatBased: product.prices?.some((item: any) => !item.isArchived && item.amountType === 'seat_based') ?? false,
    priceAmount: priceAmount(price),
    priceCurrency: price?.priceCurrency ?? null,
    trialLabel,
    customPrice: price?.amountType === 'custom' && typeof price.minimumAmount === 'number'
      ? {
          minimumAmount: price.minimumAmount,
          maximumAmount: price.maximumAmount ?? null,
          presetAmount: price.presetAmount ?? null,
        }
      : undefined,
    metadata,
    badges: [productKind, productPlacement, ...(badge ? [badge] : [])],
    images: (product.medias ?? [])
      .filter((media: any) => media.isUploaded && media.mimeType?.startsWith('image/') && media.publicUrl)
      .map((media: any) => ({ url: media.publicUrl, alt: media.name || product.name })),
  };
}

export function sortBillingProducts(products: BillingProduct[]) {
  return [...products].sort((left, right) => {
    if (left.featured !== right.featured) return left.featured ? -1 : 1;
    if (left.sortOrder !== right.sortOrder) return left.sortOrder - right.sortOrder;
    return left.name.localeCompare(right.name);
  });
}
