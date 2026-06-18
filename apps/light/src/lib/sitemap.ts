import { routes } from "~/i18n/routes";
import { useTranslatedPath } from "~/i18n/utils";

const ERROR_PAGES = ["401", "403", "404", "418", "503", "maintenance"];

function withTrailingSlash(path: string) {
	return path.endsWith("/") ? path : `${path}/`;
}

export function getSitemapPaths(): string[] {
	const locales = Object.keys(routes) as (keyof typeof routes)[];
	const paths = new Set<string>();

	for (const locale of locales) {
		const translatePath = useTranslatedPath(locale);
		paths.add(withTrailingSlash(translatePath("", locale)));
		for (const routeKey of Object.keys(routes[locale])) {
			paths.add(withTrailingSlash(translatePath(routeKey, locale)));
		}
	}

	for (const code of ERROR_PAGES) paths.add(`/error/${code}/`);

	return [...paths].sort();
}
