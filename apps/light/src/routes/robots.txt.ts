import type { APIEvent } from "@solidjs/start/server";

const getRobotsTxt = (sitemapURL: URL) => `
User-agent: *
Allow: /

Sitemap: ${sitemapURL.href}
`;

export function GET(event: APIEvent) {
	const sitemapURL = new URL("/sitemap-index.xml", event.request.url);
	return new Response(getRobotsTxt(sitemapURL));
}
