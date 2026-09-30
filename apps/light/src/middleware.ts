import { createMiddleware, type RequestMiddleware, type ResponseMiddleware } from "@solidjs/start/middleware";
import { setCookie, deleteCookie, HTTPResponse } from "h3";
import { createSupabaseServerClient } from "core";
import { getLangFromUrl } from "~/i18n/utils";
import {
	createMiddlewareRoutePolicy,
	getLocalizedHomePath,
	getLocalizedRoutePath,
	normalizeRoutePathname,
	parseMaintenanceLevel,
	routeMatches,
	type Locale,
} from "~/lib/middleware/routes";
import type { FetchEvent } from "@solidjs/start/server";

const routePolicy = createMiddlewareRoutePolicy({
	additionalProtectedRoutes: import.meta.env.ADDITIONAL_PROTECTED_ROUTES,
	additionalAdminRoutes: import.meta.env.ADDITIONAL_ADMIN_ROUTES,
	additionalMaintenanceBlockedRoutes: import.meta.env.ADDITIONAL_MAINTENANCE_BLOCKED_ROUTES,
});
const maintenanceLevel = parseMaintenanceLevel(import.meta.env.MAINTENANCE_LEVEL);

const errorPages = {
	401: "/error/401",
	403: "/error/403",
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

const auth: RequestMiddleware = async (event) => {
	const url = new URL(event.request.url);
	const pathname = normalizeRoutePathname(url.pathname);
	const lang = getLangFromUrl(url) as Locale;
	const isAdminRoute = routeMatches(pathname, routePolicy.adminRoutes);
	const isProtectedRoute = routeMatches(pathname, routePolicy.protectedRoutes);
	const signInPath = getLocalizedRoutePath("signin", lang);
	const signUpPath = getLocalizedRoutePath("signup", lang);
	const isAuthRoute = pathname === signInPath || pathname === signUpPath;

	let user: App.RequestEventLocals["sb_user"] | null = null;
	const cookieSetter = {
		set(name: string, value: string, options?: any) {
			setCookie(event.nativeEvent, name, value, options);
		},
	};
	const supabase = createSupabaseServerClient(event.request, cookieSetter);
	event.locals.supabase = supabase;
	event.locals.isAdmin = false;

	if (supabase) {
		try {
			const { data, error } = await supabase.auth.getUser();
			if (error) {
				deleteCookie(event.nativeEvent, "sb-access-token", { path: "/" });
				deleteCookie(event.nativeEvent, "sb-refresh-token", { path: "/" });
			}
			if (data.user) {
				user = {
					id: data.user.id,
					email: data.user.email ?? "",
					name: data.user.user_metadata?.name,
					emailConfirmedAt: data.user.email_confirmed_at ?? "",
					lastSignInAt: data.user.last_sign_in_at ?? "",
					createdAt: data.user.created_at ?? "",
					updatedAt: data.user.updated_at ?? "",
				};
			}
		} catch {
			deleteCookie(event.nativeEvent, "sb-access-token", { path: "/" });
			deleteCookie(event.nativeEvent, "sb-refresh-token", { path: "/" });
		}
		event.locals.sb_user = user;
	} else {
		event.locals.sb_user = null;
		deleteCookie(event.nativeEvent, "sb-access-token", { path: "/" });
		deleteCookie(event.nativeEvent, "sb-refresh-token", { path: "/" });

		if (isAdminRoute) {
			return renderErrorResponse(event, `/error/404?l=${lang}`, 404);
		}
		if (isProtectedRoute) {
			return renderErrorResponse(event, `/error/401?l=${lang}`, 401);
		}
		if (isAuthRoute) {
			return renderErrorResponse(event, `/error/503?l=${lang}`, 503);
		}
	}

	if (isProtectedRoute && !user) {
		const signIn = new URL(signInPath, url);
		signIn.searchParams.set("returnTo", pathname);
		return Response.redirect(signIn, 302);
	}

	if (isAuthRoute && user) {
		return Response.redirect(new URL(getLocalizedHomePath(lang), url), 302);
	}

	const adminWhitelist = (import.meta.env.ADMIN_WHITELIST ?? "")
		.split(",")
		.map((id: string) => id.trim())
		.filter(Boolean);

	event.locals.isAdmin = Boolean(user && adminWhitelist.includes(user.id));
	if (isAdminRoute && !event.locals.isAdmin) {
		return renderErrorResponse(event, `/error/403?l=${lang}`, 403);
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
	onRequest: [maintenance, auth],
	onBeforeResponse: [status as ResponseMiddleware],
});
