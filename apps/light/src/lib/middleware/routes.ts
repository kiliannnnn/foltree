import { routes } from '../../i18n/routes';
import { defaultLang, showDefaultLang } from '../../i18n/ui';

export type Locale = keyof typeof routes;
export type CanonicalRouteKey = keyof (typeof routes)[typeof defaultLang];

export interface MiddlewareRouteEnvironment {
	additionalProtectedRoutes?: string;
	additionalAdminRoutes?: string;
	additionalMaintenanceBlockedRoutes?: string;
}

export interface MiddlewareRoutePolicy {
	protectedRoutes: readonly string[];
	adminRoutes: readonly string[];
	maintenanceBlockedRoutes: readonly string[];
}

const DEFAULT_PROTECTED_ROUTES: CanonicalRouteKey[] = ['dashboard'];
const DEFAULT_ADMIN_ROUTES: CanonicalRouteKey[] = ['admin'];
const DEFAULT_MAINTENANCE_BLOCKED_ROUTES: CanonicalRouteKey[] = ['contact'];
const locales = Object.keys(routes) as Locale[];

function normalizeLiteralPath(value: string, variableName: string): string {
	if (
		!value.startsWith('/') ||
		value.startsWith('//') ||
		value.includes('?') ||
		value.includes('#') ||
		value.includes('\\')
	) {
		throw new Error(
			`${variableName} contains an invalid route "${value}". Use a canonical route key or an absolute path without a query or hash.`,
		);
	}

	const normalized = value.replace(/\/+/g, '/').replace(/\/$/, '');
	return normalized || '/';
}

function isCanonicalRouteKey(value: string): value is CanonicalRouteKey {
	return locales.every((locale) => value in routes[locale]);
}

function parseRouteEntries(value: string | undefined, variableName: string): string[] {
	if (!value?.trim()) return [];

	return value.split(',').map((entry) => {
		const normalized = entry.trim();

		if (!normalized) {
			throw new Error(`${variableName} contains an empty route entry.`);
		}

		if (normalized.startsWith('/')) {
			return normalizeLiteralPath(normalized, variableName);
		}

		if (!isCanonicalRouteKey(normalized)) {
			throw new Error(`${variableName} contains an unknown canonical route key "${normalized}".`);
		}

		return normalized;
	});
}

export function getLocalizedRoutePath(routeKey: CanonicalRouteKey, locale: Locale): string {
	const localePrefix = locale === defaultLang && !showDefaultLang ? '' : `/${locale}`;
	return `${localePrefix}/${routes[locale][routeKey]}`;
}

export function getLocalizedHomePath(locale: Locale): string {
	return locale === defaultLang && !showDefaultLang ? '/' : `/${locale}/`;
}

function expandRouteEntry(entry: string): string[] {
	if (entry.startsWith('/')) return [entry];

	if (!isCanonicalRouteKey(entry)) {
		throw new Error(`Unknown canonical route key "${entry}".`);
	}

	return locales.map((locale) => getLocalizedRoutePath(entry, locale));
}

function expandRouteEntries(entries: readonly string[]): string[] {
	return [...new Set(entries.flatMap(expandRouteEntry))];
}

export function createMiddlewareRoutePolicy(
	environment: MiddlewareRouteEnvironment,
): MiddlewareRoutePolicy {
	const adminEntries = [
		...DEFAULT_ADMIN_ROUTES,
		...parseRouteEntries(environment.additionalAdminRoutes, 'ADDITIONAL_ADMIN_ROUTES'),
	];
	const protectedEntries = [
		...DEFAULT_PROTECTED_ROUTES,
		...adminEntries,
		...parseRouteEntries(environment.additionalProtectedRoutes, 'ADDITIONAL_PROTECTED_ROUTES'),
	];
	const maintenanceBlockedEntries = [
		...DEFAULT_MAINTENANCE_BLOCKED_ROUTES,
		...parseRouteEntries(
			environment.additionalMaintenanceBlockedRoutes,
			'ADDITIONAL_MAINTENANCE_BLOCKED_ROUTES',
		),
	];

	return {
		protectedRoutes: expandRouteEntries(protectedEntries),
		adminRoutes: expandRouteEntries(adminEntries),
		maintenanceBlockedRoutes: expandRouteEntries(maintenanceBlockedEntries),
	};
}

export function normalizeRoutePathname(pathname: string): string {
	const normalized = pathname.replace(/\/+/g, '/').replace(/\/$/, '');
	return normalized || '/';
}

export function routeMatches(pathname: string, configuredRoutes: readonly string[]): boolean {
	const normalizedPathname = normalizeRoutePathname(pathname);

	return configuredRoutes.some((route) => {
		const normalizedRoute = normalizeRoutePathname(route);
		return (
			normalizedRoute === '/' ||
			normalizedPathname === normalizedRoute ||
			normalizedPathname.startsWith(`${normalizedRoute}/`)
		);
	});
}

export function parseMaintenanceLevel(value: string | undefined): 0 | 1 | 2 {
	const normalized = value?.trim() || '0';

	if (normalized !== '0' && normalized !== '1' && normalized !== '2') {
		throw new Error('MAINTENANCE_LEVEL must be 0, 1, or 2.');
	}

	return Number(normalized) as 0 | 1 | 2;
}
