import { createMiddleware, type RequestMiddleware, type ResponseMiddleware } from "@solidjs/start/middleware";
import { HTTPResponse } from "h3";
import { getLangFromUrl } from "~/i18n/utils";
import {
	createMiddlewareRoutePolicy,
	normalizeRoutePathname,
	parseMaintenanceLevel,
	routeMatches,
} from "~/lib/middleware/routes";
import type { FetchEvent } from "@solidjs/start/server";

const routePolicy = createMiddlewareRoutePolicy({
	additionalMaintenanceBlockedRoutes: import.meta.env.ADDITIONAL_MAINTENANCE_BLOCKED_ROUTES,
});
const maintenanceLevel = parseMaintenanceLevel(import.meta.env.MAINTENANCE_LEVEL);

const errorPages = {
	404: "/error/404",
	418: "/error/418",
	503: "/error/503",
} as const;

// SolidStart's alpha middleware has no Astro-style "rewrite and re-run the whole
// pipeline" primitive, so error pages are fetched internally (same-origin, same
// cookies) and the real status is forced onto the returned response.
//
// Must build the result with h3's own `HTTPResponse` rather than the global
// `Response` constructor: h3's `callMiddleware` treats any middleware-returned
// `Response` whose `.status === 404` as a "not found, fall through to the next
// handler" signal (see h3/dist/h3.mjs `is404`), silently discarding our 404 and
// rendering the real matched page with a 200 instead. `HTTPResponse` isn't an
// `instanceof Response`, so it skips that special-casing while h3 still reads
// its `status` correctly when finalizing the response.
async function renderErrorResponse(event: FetchEvent, path: string, status: number): Promise<Response> {
	const target = new URL(path, event.request.url);
	const upstream = await fetch(target, {
		headers: { cookie: event.request.headers.get("cookie") ?? "" },
	});
	const body = await upstream.text();
	const headers = new Headers(upstream.headers);
	// The body is re-sent as a plain string, so the upstream framing headers no
	// longer apply: keeping `transfer-encoding: chunked` next to the length Node
	// adds makes the response invalid ("Content-Length can't be present with
	// Transfer-Encoding") and every 404 turns into a 500.
	headers.delete("content-length");
	headers.delete("transfer-encoding");
	headers.delete("content-encoding");
	return new HTTPResponse(body, { status, statusText: upstream.statusText, headers }) as unknown as Response;
}

const maintenance: RequestMiddleware = async (event) => {
	const pathname = normalizeRoutePathname(new URL(event.request.url).pathname);

	if (pathname === "/error/maintenance") {
		return;
	}

	const blocksAllRoutes = maintenanceLevel === 2;
	const blocksConfiguredRoute =
		maintenanceLevel === 1 && routeMatches(pathname, routePolicy.maintenanceBlockedRoutes);

	if (blocksAllRoutes || blocksConfiguredRoute) {
		const lang = getLangFromUrl(new URL(event.request.url));
		return renderErrorResponse(event, `/error/maintenance?l=${lang}`, 200);
	}
};

// Mirrors Astro's post-render `status` middleware: pages under /error/{code} get
// their real HTTP status forced (they'd otherwise render with a 200), and any page
// that organically rendered with a known error status (e.g. an unmatched route
// returning 404) gets swapped for the matching, nicely-styled error page while
// keeping that real status code on the response sent to the client.
// `ResponseMiddleware`'s type omits the `Promise<void | Response>` shape that
// `RequestMiddleware` allows, even though both are awaited identically at runtime
// (see @solidjs/start/dist/middleware/index.js) — cast at the createMiddleware call below.
async function status(event: FetchEvent) {
	const url = new URL(event.request.url);
	const pathname = normalizeRoutePathname(url.pathname);
	const errorPage = Object.entries(errorPages).find(([, path]) => path === pathname);

	if (errorPage) {
		event.response.status = Number(errorPage[0]);
		return;
	}

	const currentStatus = event.response.status ?? 200;
	const statusPage = errorPages[currentStatus as keyof typeof errorPages];
	if (statusPage) {
		const lang = getLangFromUrl(url);
		return renderErrorResponse(event, `${statusPage}?l=${lang}`, currentStatus);
	}
}

export default createMiddleware({
	onRequest: [maintenance],
	onBeforeResponse: [status as ResponseMiddleware],
});
