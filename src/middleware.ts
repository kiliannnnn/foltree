import { getLangFromUrl } from '@/i18n/utils';
import {
	createMiddlewareRoutePolicy,
	getLocalizedHomePath,
	getLocalizedRoutePath,
	normalizeRoutePathname,
	parseMaintenanceLevel,
	routeMatches,
	type Locale,
} from '@/lib/middleware/routes';
import { createSupabaseServerClient } from '@/lib/supabase';
import { sequence } from 'astro:middleware';
import type { APIContext } from 'astro';

interface NextFunction {
	(): Promise<Response>;
}

const routePolicy = createMiddlewareRoutePolicy({
	additionalProtectedRoutes: import.meta.env.ADDITIONAL_PROTECTED_ROUTES,
	additionalAdminRoutes: import.meta.env.ADDITIONAL_ADMIN_ROUTES,
	additionalMaintenanceBlockedRoutes: import.meta.env.ADDITIONAL_MAINTENANCE_BLOCKED_ROUTES,
});
const maintenanceLevel = parseMaintenanceLevel(import.meta.env.MAINTENANCE_LEVEL);

const errorPages = {
	401: '/error/401',
	403: '/error/403',
	404: '/error/404',
	418: '/error/418',
	503: '/error/503',
} as const;

async function maintenance(context: APIContext, next: NextFunction): Promise<Response> {
	const pathname = normalizeRoutePathname(context.url.pathname);

	if (pathname === '/error/maintenance') {
		return next();
	}

	const blocksAllRoutes = maintenanceLevel === 2;
	const blocksConfiguredRoute =
		maintenanceLevel === 1 && routeMatches(pathname, routePolicy.maintenanceBlockedRoutes);

	if (blocksAllRoutes || blocksConfiguredRoute) {
		const lang = getLangFromUrl(context.url);
		return context.rewrite(`/error/maintenance?l=${lang}`);
	}

	return next();
}

async function status({ url, rewrite }: APIContext, next: NextFunction): Promise<Response> {
	const response = await next();
	const pathname = normalizeRoutePathname(url.pathname);
	const errorPage = Object.entries(errorPages).find(([, path]) => path === pathname);

	if (errorPage) {
		return new Response(await response.text(), {
			status: Number(errorPage[0]),
			statusText: response.statusText,
			headers: response.headers,
		});
	}

	const statusPage = errorPages[response.status as keyof typeof errorPages];
	if (statusPage) {
		const lang = getLangFromUrl(url);
		return rewrite(`${statusPage}?l=${lang}`);
	}

	return response;
}

async function auth(
	{ locals, url, cookies, redirect, request }: APIContext,
	next: NextFunction,
): Promise<Response> {
	const pathname = normalizeRoutePathname(url.pathname);
	const lang = getLangFromUrl(url) as Locale;
	const isAdminRoute = routeMatches(pathname, routePolicy.adminRoutes);
	const isProtectedRoute = routeMatches(pathname, routePolicy.protectedRoutes);
	const signInPath = getLocalizedRoutePath('signin', lang);
	const signUpPath = getLocalizedRoutePath('signup', lang);
	const isAuthRoute = pathname === signInPath || pathname === signUpPath;

	let user: App.Locals['sb_user'] | null = null;
	const supabase = createSupabaseServerClient(request, cookies);
	locals.supabase = supabase;
	locals.isAdmin = false;

	if (supabase) {
		try {
			const { data, error } = await supabase.auth.getUser();
			if (error) {
				cookies.delete('sb-access-token', { path: '/' });
				cookies.delete('sb-refresh-token', { path: '/' });
			}
			if (data.user) {
				user = {
					id: data.user.id,
					email: data.user.email ?? '',
					name: data.user.user_metadata?.name,
					emailConfirmedAt: data.user.email_confirmed_at ?? '',
					lastSignInAt: data.user.last_sign_in_at ?? '',
					createdAt: data.user.created_at ?? '',
					updatedAt: data.user.updated_at ?? '',
				};
			}
		} catch {
			cookies.delete('sb-access-token', { path: '/' });
			cookies.delete('sb-refresh-token', { path: '/' });
		}
		locals.sb_user = user;
	} else {
		locals.sb_user = null;
		cookies.delete('sb-access-token', { path: '/' });
		cookies.delete('sb-refresh-token', { path: '/' });

		if (isAdminRoute) {
			return new Response(null, { status: 404 });
		}
		if (isProtectedRoute) {
			return new Response(null, { status: 401 });
		}
		if (isAuthRoute) {
			return new Response(null, { status: 503 });
		}
	}

	if (isProtectedRoute && !user) {
		return redirect(signInPath);
	}

	if (isAuthRoute && user) {
		return redirect(getLocalizedHomePath(lang));
	}

	const adminWhitelist = (import.meta.env.ADMIN_WHITELIST ?? '')
		.split(',')
		.map((id: string) => id.trim())
		.filter(Boolean);

	locals.isAdmin = Boolean(user && adminWhitelist.includes(user.id));
	if (isAdminRoute && !locals.isAdmin) {
		return new Response(null, { status: 403 });
	}

	return next();
}

export const onRequest = sequence(maintenance, status, auth);
