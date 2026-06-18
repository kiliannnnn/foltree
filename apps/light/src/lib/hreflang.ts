import { routes, defaultLang, showDefaultLang } from '~/i18n/ui';

type HrefEntry = { hreflang: string; href: string };

/**
 * Build hreflang entries for all locales plus an "x-default".
 * Detects the current route from `currentUrl` and maps to locale slugs via `routes`.
 * Honors `defaultLang` and `showDefaultLang` when composing paths.
 * @param currentUrl The URL to inspect (uses origin and pathname)
 * @returns Array of { hreflang: string; href: string }
 */
export function getHreflangLinks(currentUrl: URL): HrefEntry[] {
  const origin = currentUrl.origin;
  const pathname = currentUrl.pathname.replace(/\/$/, '');
  const parts = pathname.split('/').filter(Boolean);
  const maybeLang = parts[0];

  const locales = Object.keys(routes) as Array<keyof typeof routes>;

  let routeKey: string | undefined;
  for (const l of locales) {
    const candidate = (parts[0] === l && parts[1]) ? parts[1] : parts[0];
    const mapping = (routes as Record<string, Record<string, string>>)[l] || {};
    const found = Object.keys(mapping).find((k) => mapping[k] === candidate);
    if (found) {
      routeKey = found;
      break;
    }
  }

  const entries: HrefEntry[] = locales.map((l) => {
    const mapping = (routes as Record<string, Record<string, string>>)[l] || {};
    let path: string;
    if (!routeKey) {
      path = (l === defaultLang && !showDefaultLang) ? '/' : `/${l}/`;
    } else {
      const slug = mapping[routeKey];
      if (l === defaultLang && !showDefaultLang) {
        path = slug ? `/${slug}` : '/';
      } else {
        path = slug ? `/${l}/${slug}` : `/${l}/`;
      }
    }

    return { hreflang: l, href: new URL(path, origin).toString() };
  });

  let defaultPath: string;
  if (!routeKey) {
    defaultPath = (defaultLang === defaultLang && !showDefaultLang) ? '/' : `/${defaultLang}/`;
  } else {
    const slug = (routes as any)[defaultLang]?.[routeKey];
    defaultPath = (!slug && !showDefaultLang) ? '/' : (slug ? `/${slug}` : `/${defaultLang}/`);
  }

  entries.push({ hreflang: 'x-default', href: new URL(defaultPath, origin).toString() });

  return entries;
}

export default getHreflangLinks;
