import { ui, defaultLang, showDefaultLang, routes } from '~/i18n/ui';

export function getLangFromUrl(url: URL) {
    const [, lang] = url.pathname.split('/');
    if (lang in ui) return lang as keyof typeof ui;
    return defaultLang;
}

export function useTranslations(lang: keyof typeof ui) {
    return function t(key: keyof typeof ui[typeof defaultLang]) {
        return (ui[lang] as any)[key] || ui[defaultLang][key];
    }
}

export function useTranslationsRoute(lang: keyof typeof routes) {
    return function translateRoute(route: string) {
        return (routes[lang] as Record<string, string>)[route] || route;
    }
}

export function useTranslatedPath(lang: keyof typeof routes) {
  return function translatePath(routeKey: string, l: string = defaultLang) {
    if (!routeKey) {
      return l === defaultLang && !showDefaultLang ? '/' : `/${l}/`;
    }
    const slug = (routes as Record<string, Record<string, string>>)[l]?.[routeKey];
    if (l === defaultLang && !showDefaultLang) {
      return slug ? `/${slug}` : '/';
    }
    return slug ? `/${l}/${slug}` : `/${l}/`;
  }
}

export function getRouteFromUrl(url: URL): string | undefined {
  const pathname = new URL(url).pathname.replace(/\/$/, '');
  const parts = pathname.split('/').filter(Boolean);
  let path = parts.length > 1 ? parts[1] : parts[0];
  if (!path) return undefined;

  const currentLang = getLangFromUrl(url);
  const langRoutes = routes[currentLang];

  const getKeyByValue = (obj: Record<string, string>, value: string): string | undefined => {
    return Object.keys(obj).find((key) => obj[key] === value);
  };

  const reversedKey = getKeyByValue(langRoutes, path);
  if (reversedKey) return reversedKey;

  if ((langRoutes as Record<string, string>)[path]) return path;

  if (currentLang === defaultLang) {
    const defaultRoutes = routes[defaultLang];
    const defaultKey = getKeyByValue(defaultRoutes, path);
    if (defaultKey) return defaultKey;
    if (path in defaultRoutes) return path;
  }

  return undefined;
}
