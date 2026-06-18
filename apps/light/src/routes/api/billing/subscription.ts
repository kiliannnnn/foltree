import type { APIEvent } from "@solidjs/start/server";
import type { BillingProductsResponse, BillingSessionResponse, BillingSubscriptionResponse } from "types";
import { billingAccessToken, billingApi } from "~/lib/billing/server";

export async function GET(event: APIEvent) {
	const token = await billingAccessToken(event);
	if (!token) return new Response("Authentication is required.", { status: 401 });
	try {
		const [subscriptionResponse, plansResponse] = await Promise.all([
			billingApi<BillingSubscriptionResponse>("/billing/subscription", undefined, token),
			billingApi<BillingProductsResponse>("/billing/products?placement=pricing"),
		]);
		return Response.json({ subscription: subscriptionResponse.subscription, plans: plansResponse.products, billingError: "" });
	} catch (error) {
		return Response.json({
			subscription: null,
			plans: [],
			billingError: error instanceof Error ? error.message : "Billing is temporarily unavailable.",
		});
	}
}

export async function POST(event: APIEvent) {
	const token = await billingAccessToken(event);
	if (!token) return new Response("Authentication is required.", { status: 401 });
	const form = await event.request.formData();
	const action = String(form.get("action") ?? "");
	const endpoints: Record<string, string> = {
		change: "/billing/subscription/change",
		cancel: "/billing/subscription/cancel",
		resume: "/billing/subscription/resume",
		portal: "/billing/subscription/portal",
	};
	const endpoint = endpoints[action];
	if (!endpoint) return new Response("Unknown subscription action.", { status: 400 });

	const url = new URL(event.request.url);
	const body =
		action === "change"
			? { planId: String(form.get("planId") ?? "") }
			: action === "cancel"
				? { reason: form.get("reason") || undefined, comment: form.get("comment") || undefined }
				: action === "portal"
					? { returnUrl: new URL("/dashboard", url.origin).toString() }
					: {};
	try {
		const result = await billingApi<BillingSessionResponse>(
			endpoint,
			{ method: "POST", body: JSON.stringify(body) },
			token,
		);
		return action === "portal" ? Response.redirect(result.url, 303) : Response.redirect(new URL("/dashboard", url.origin), 303);
	} catch (error) {
		return new Response(error instanceof Error ? error.message : "Subscription action failed.", { status: 502 });
	}
}
