import { createSignal, createResource, createMemo } from "solid-js";
import * as i18n from "@solid-primitives/i18n";
import en from "./en.json";

export type Locale = "en" | "fr" | "es" | "ja";

const getInitialLocale = (): Locale => {
  try {
    const stored = (typeof localStorage !== 'undefined') ? (localStorage.getItem('locale') as Locale | null) : null;
    return (stored as Locale) ?? 'en';
  } catch (e) {
    return 'en';
  }
};

const [locale, setLocale] = createSignal<Locale>(getInitialLocale());

// Use Vite's import.meta.glob to statically include locale JSON files.
// This avoids dynamic import patterns that Vite cannot analyze.
const modules: Record<string, any> = import.meta.glob('./*.json', { eager: true, import: 'default' });

function fetchDictionarySync(l: Locale) {
  const key = `./${l}.json`;
  const raw = modules[key];
  return raw ? i18n.flatten(raw as any) : undefined;
}

const initial = i18n.flatten(en as any);

const [dict] = createResource<ReturnType<typeof i18n.flatten> | undefined, Locale>(locale, (l) => Promise.resolve(fetchDictionarySync(l)), {
  initialValue: initial,
});

const translator = createMemo(() => {
  return i18n.translator(() => dict(), i18n.resolveTemplate);
});

export function t(path: string, params?: Record<string, any>) {
  const tr = translator();
  return tr ? (tr as any)(path, params) : undefined;
}

export { locale as currentLocale, setLocale, dict };

export default { t, currentLocale: locale, setLocale, dict };
