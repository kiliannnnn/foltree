import { isValidUrl } from '@/lib/utils';
import type { BillingProviderName } from './types';

const DEFAULT_BILLING_SUCCESS_PATH = '/success';
const DEFAULT_BILLING_RETURN_PATH = '/dashboard';

export function getBillingProviderName(): BillingProviderName {
	if (import.meta.env.BILLING_PROVIDER === 'polar') {
		return 'polar';
	}

	if (typeof import.meta.env.POLAR_ACCESS_TOKEN === 'string' && import.meta.env.POLAR_ACCESS_TOKEN.length > 0) {
		return 'polar';
	}

	return 'none';
}

export function getBillingServerName() {
	return import.meta.env.POLAR_SERVER === 'sandbox' ? 'sandbox' : 'production';
}

export function resolveBillingUrl(configuredUrl: string | undefined, requestUrl: URL, fallbackPath = DEFAULT_BILLING_RETURN_PATH) {
	if (configuredUrl?.startsWith('/') && !configuredUrl.startsWith('//')) {
		return new URL(configuredUrl, requestUrl.origin).toString();
	}

	if (isValidUrl(configuredUrl)) {
		return configuredUrl;
	}

	return new URL(fallbackPath, requestUrl.origin).toString();
}

export function getBillingSuccessUrl(requestUrl: URL) {
	return resolveBillingUrl(import.meta.env.SUCCESS_URL, requestUrl, DEFAULT_BILLING_SUCCESS_PATH);
}

export function getBillingReturnUrl(requestUrl: URL) {
	return resolveBillingUrl(import.meta.env.RETURN_URL, requestUrl);
}

export function getBillingPortalUrl(requestUrl: URL) {
	return resolveBillingUrl(import.meta.env.PORTAL_URL, requestUrl);
}
