import { Component, Show, createSignal, onCleanup, onMount } from "solid-js";
import { Card, Select } from "@galaxy/ui";
import { IgnoreSettings, ScanSettings } from "workbench";
import { Page } from "../components/Page";
import { currentLocale, setLocale, t } from "../i18n";
import { desktopPlatform } from "../lib/platform";

type ThemeSelection = "light" | "deep-field";

function readThemeSelection(): ThemeSelection {
  const stored = localStorage.getItem("theme") || localStorage.getItem("theme-variant") || document.documentElement.getAttribute("data-theme");
  return stored === "light" ? "light" : "deep-field";
}

export const Settings: Component = () => {
  const [themeSelection, setThemeSelection] = createSignal<ThemeSelection>("deep-field");
  const [langSelection, setLangSelection] = createSignal<string>("en");

  onMount(() => {
    try {
      setThemeSelection(readThemeSelection());
    } catch {
      setThemeSelection("deep-field");
    }

    const onStorage = () => {
      try {
        setThemeSelection(readThemeSelection());
      } catch {
        setThemeSelection("deep-field");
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
    <Page>
    <div class="mx-auto w-full max-w-3xl px-4 py-4">
      <h1 class="mb-4 text-2xl font-bold">{t("settings.title")}</h1>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">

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
                  { value: "deep-field", label: t("settings.options.dark") },
                  { value: "light", label: t("settings.options.light") },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Keyed on the language, which these read once. */}
        <Show when={currentLocale()} keyed>
          {(lang) => (
            <>
              <Card>
                <h2 class="mb-3 text-lg font-semibold">{t("settings.scan.title")}</h2>
                <ScanSettings lang={lang} canFollowSymlinks={desktopPlatform.canFollowSymlinks} />
              </Card>
              <Card>
                <IgnoreSettings lang={lang} />
              </Card>
            </>
          )}
        </Show>

      </div>
    </div>
    </Page>
  );
};

export default Settings;
