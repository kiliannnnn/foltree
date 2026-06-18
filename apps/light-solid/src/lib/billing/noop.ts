import type { BillingProvider } from './types';

function unavailableResponse(message: string) {
	return new Response(message, { status: 503 });
}

export function createNoopBillingProvider(): BillingProvider {
	return {
		name: 'none',
		label: 'Billing disabled',
		enabled: false,
		capabilities: {
			subscriptions: false,
			digitalGoods: false,
			physicalGoods: false,
			usageBasedBilling: false,
			customerPortal: false,
			webhooks: false,
		},
		products: async () => [],
		purchaseSummary: async () => null,
		checkout: async () => unavailableResponse('Billing is not configured for this template yet.'),
		portal: async () => unavailableResponse('Billing is not configured for this template yet.'),
		webhooks: async () => unavailableResponse('Billing is not configured for this template yet.'),
	};
}
