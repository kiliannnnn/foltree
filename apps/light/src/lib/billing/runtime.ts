const DEFAULT_BILLING_SUCCESS_PATH = '/success';
const DEFAULT_BILLING_RETURN_PATH = '/dashboard';

export function resolveBillingUrl(requestUrl: URL, fallbackPath = DEFAULT_BILLING_RETURN_PATH) {
	return new URL(fallbackPath, requestUrl.origin).toString();
}

export function getBillingSuccessUrl(requestUrl: URL) {
	return resolveBillingUrl(requestUrl, DEFAULT_BILLING_SUCCESS_PATH);
}

export function getBillingReturnUrl(requestUrl: URL) {
	return resolveBillingUrl(requestUrl);
}

export function getBillingPortalUrl(requestUrl: URL) {
	return resolveBillingUrl(requestUrl);
}
