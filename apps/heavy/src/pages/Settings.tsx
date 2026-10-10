import { Component, createSignal, onCleanup, onMount } from "solid-js";
import { Card, Input, Select, Switch } from "@galaxy/ui";
import { currentLocale, setLocale, t } from "../i18n";

type ThemeSelection = "light" | "deep-field";

function readThemeSelection(): ThemeSelection {
  const stored = localStorage.getItem("theme") || localStorage.getItem("theme-variant") || document.documentElement.getAttribute("data-theme");
  return stored === "dark" || stored === "deep-field" ? "deep-field" : "light";
}

export const Settings: Component = () => {
  const [displayName, setDisplayName] = createSignal("");
  const [compact, setCompact] = createSignal(false);
  const [analytics, setAnalytics] = createSignal(true);
  const [themeSelection, setThemeSelection] = createSignal<ThemeSelection>("light");
  const [langSelection, setLangSelection] = createSignal<string>("en");

  onMount(() => {
    try {
      setThemeSelection(readThemeSelection());
    } catch {
      setThemeSelection("light");
    }

    const onStorage = () => {
      try {
        setThemeSelection(readThemeSelection());
      } catch {
        setThemeSelection("light");
      }
    };

    window.addEventListener("storage", onStorage);
    onCleanup(() => window.removeEventListener("storage", onStorage));
  });

  onMount(() => {
    try {
      const stored = localStorage.getItem("locale");
      setLangSelection(stored ?? currentLocale() ?? "en");
    } catch {
      setLangSelection(currentLocale() ?? "en");
    }

    const onStorageLang = () => {
      try {
        const stored = localStorage.getItem("locale");
        setLangSelection(stored ?? currentLocale() ?? "en");
      } catch {
        setLangSelection(currentLocale() ?? "en");
      }
    };

    window.addEventListener("storage", onStorageLang);
    onCleanup(() => window.removeEventListener("storage", onStorageLang));
  });

  return (
    <div class="px-4 py-6">
      <h1 class="mb-4 text-2xl font-bold">{t("settings.title")}</h1>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <h2 class="mb-3 text-lg font-semibold">{t("settings.account.title")}</h2>
          <Input placeholder={t("settings.account.displayNamePlaceholder")} value={displayName()} onInput={(event) => setDisplayName(event.currentTarget.value)} />
        </Card>

        <Card>
          <h2 class="mb-3 text-lg font-semibold">{t("settings.language.title")}</h2>
          <div>
            <div class="font-medium">{t("settings.language.defaultLabel")}</div>
            <div class="text-sm text-[var(--text-muted)]">{t("settings.language.defaultDescription")}</div>
            <div class="mt-3">
              <Select
                value={langSelection()}
                onInput={(event) => {
                  const value = event.currentTarget.value;
                  try { localStorage.setItem("locale", value); } catch {}
                  try { setLocale(value as any); } catch {}
                  setLangSelection(value);
                }}
                options={[
                  { value: "en", label: t("settings.language.option.en") },
                  { value: "fr", label: t("settings.language.option.fr") },
                  { value: "es", label: t("settings.language.option.es") },
                  { value: "ja", label: t("settings.language.option.ja") },
                ]}
              />
            </div>
          </div>
        </Card>

        <Card>
          <h2 class="mb-3 text-lg font-semibold">{t("settings.appearance.themeTitle")}</h2>
          <div>
            <div class="font-medium">{t("settings.appearance.defaultThemeLabel")}</div>
            <div class="text-sm text-[var(--text-muted)]">{t("settings.appearance.defaultThemeDescription")}</div>
            <div class="mt-3">
              <Select
                value={themeSelection()}
                onInput={(event) => {
                  const value = event.currentTarget.value as ThemeSelection;
                  try { localStorage.setItem("theme", value); } catch {}
                  try { localStorage.setItem("theme-variant", value === "deep-field" ? "dark" : "light"); } catch {}
                  document.documentElement.setAttribute("data-theme", value);
                  setThemeSelection(value);
                  window.dispatchEvent(new Event("storage"));
                }}
                options={[
                  { value: "light", label: t("settings.options.light") },
                  { value: "deep-field", label: t("settings.options.dark") },
                ]}
              />
            </div>
          </div>
        </Card>

        <Card>
          <h2 class="mb-3 text-lg font-semibold">{t("settings.preferences.title")}</h2>
          <div class="grid gap-4">
            <div class="flex items-center justify-between gap-3">
              <div>
                <div class="font-medium">{t("settings.appearance.compactUILabel")}</div>
                <div class="text-sm text-[var(--text-muted)]">{t("settings.appearance.compactUIDescription")}</div>
              </div>
              <Switch checked={compact()} onChange={(event) => setCompact(event.currentTarget.checked)} />
            </div>
            <div class="flex items-center justify-between gap-3">
              <div>
                <div class="font-medium">{t("settings.preferences.analyticsLabel")}</div>
                <div class="text-sm text-[var(--text-muted)]">{t("settings.preferences.analyticsDescription")}</div>
              </div>
              <Switch checked={analytics()} onChange={(event) => setAnalytics(event.currentTarget.checked)} />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
