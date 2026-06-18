import type { APIEvent } from "@solidjs/start/server";
import { billingProvider } from "~/lib/billing";

export async function GET(event: APIEvent) {
	return billingProvider.portal(event as any);
}
