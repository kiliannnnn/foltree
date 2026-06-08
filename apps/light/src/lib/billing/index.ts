import { getBillingProviderName } from './runtime';
import { createNoopBillingProvider } from './noop';
import { createPolarBillingProvider } from './polar';
import type { BillingProvider } from './types';

export function getBillingProvider(): BillingProvider {
	if (getBillingProviderName() === 'polar') {
		return createPolarBillingProvider();
	}

	return createNoopBillingProvider();
}

export const billingProvider = getBillingProvider();

export * from './catalog';
export * from './runtime';
export * from './types';
