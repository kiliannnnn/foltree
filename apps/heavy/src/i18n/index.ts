import { createSignal, createResource, createMemo } from "solid-js";
import * as i18n from "@solid-primitives/i18n";
import en from "./en.json";

export type Locale = "en" | "fr" | "es" | "ja";

const [locale, setLocale] = createSignal<Locale>("en");

async function fetchDictionary(l: Locale) {
  const mod = await import(`./${l}.json`);
  // handle default export when bundlers return module with default
  const raw = (mod && (mod as any).default) ?? mod;
  return i18n.flatten(raw as any);
}

// initial dictionary (included in bundle)
const initial = i18n.flatten(en as any);

const [dict] = createResource<ReturnType<typeof i18n.flatten>, Locale>(locale, fetchDictionary, {
  initialValue: initial,
});

// translator memo that resolves templates by default
const translator = createMemo(() => {
  return i18n.translator(() => dict(), i18n.resolveTemplate);
});

export function t(path: string, params?: Record<string, any>) {
  const tr = translator();
  return tr ? (tr as any)(path, params) : undefined;
}

export { locale as currentLocale, setLocale, dict };

export default { t, currentLocale: locale, setLocale, dict };
