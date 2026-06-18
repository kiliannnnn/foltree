import type { APIEvent } from "@solidjs/start/server";
import { billingProvider } from "~/lib/billing";

export async function POST(event: APIEvent) {
	return billingProvider.webhooks(event as any);
}
