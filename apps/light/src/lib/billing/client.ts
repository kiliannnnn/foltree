import { getRequestEvent, isServer } from "solid-js/web";
import type { BillingProductPlacement } from "types";
import type { BillingProductView } from "./types";

export async function fetchBillingProducts(placement: BillingProductPlacement): Promise<BillingProductView[]> {
	const event = isServer ? getRequestEvent() : undefined;
	const path = `/api/billing/products?placement=${placement}`;
	const url = event ? new URL(path, event.request.url) : path;
	const response = await fetch(url, event ? { headers: { cookie: event.request.headers.get("cookie") ?? "" } } : undefined);
	if (!response.ok) return [];
	const { products } = (await response.json()) as { products: BillingProductView[] };
	return products;
}
