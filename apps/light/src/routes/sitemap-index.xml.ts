import type { APIEvent } from "@solidjs/start/server";

export function GET(event: APIEvent) {
	const sitemapUrl = new URL("/sitemap-0.xml", event.request.url);
	const body = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${sitemapUrl.href}</loc></sitemap></sitemapindex>`;
	return new Response(body, { headers: { "content-type": "application/xml" } });
}
