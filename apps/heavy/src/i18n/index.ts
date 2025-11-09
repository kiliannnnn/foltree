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

async function fetchDictionary(l: Locale) {
  const mod = await import(`./${l}.json`);
  const raw = (mod && (mod as any).default) ?? mod;
  return i18n.flatten(raw as any);
}

const initial = i18n.flatten(en as any);

const [dict] = createResource<ReturnType<typeof i18n.flatten>, Locale>(locale, fetchDictionary, {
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
