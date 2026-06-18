import type { APIEvent } from "@solidjs/start/server";
import { billingProvider } from "~/lib/billing";

export async function GET(event: APIEvent) {
	return billingProvider.checkout(event as any);
}
