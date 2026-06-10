import { isValidUrl } from 'core';

const DEFAULT_BILLING_SUCCESS_PATH = '/success';
const DEFAULT_BILLING_RETURN_PATH = '/dashboard';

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
