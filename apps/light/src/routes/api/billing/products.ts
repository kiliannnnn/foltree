import type { APIEvent } from "@solidjs/start/server";
import type { BillingProduct, BillingProductsResponse } from "types";
import { billingApi } from "~/lib/billing/server";
import type { BillingProductView } from "~/lib/billing/types";

export async function GET(event: APIEvent) {
	const url = new URL(event.request.url);
	const placement = url.searchParams.get("placement");
	try {
		const result = await billingApi<BillingProductsResponse>(`/billing/products${placement ? `?placement=${placement}` : ""}`);
		const products: BillingProductView[] = result.products.map((product: BillingProduct) => ({
			...product,
			checkoutProductIds: [product.id],
		}));
		return Response.json({ products });
	} catch (error) {
		return Response.json({ products: [] }, { status: error instanceof Error && "status" in error ? Number((error as any).status) : 502 });
	}
}
