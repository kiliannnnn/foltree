import { Component, For, Show, createSignal, onCleanup, onMount } from "solid-js";
import { Card, Icon } from "@galaxy/ui";
import { IgnoreSettings, ScanSettings } from "workbench";
import { Page } from "../components/Page";
import { currentLocale, setLocale, t } from "../i18n";
import { desktopPlatform } from "../lib/platform";

type ThemeSelection = "light" | "deep-field";

function readThemeSelection(): ThemeSelection {
  const stored = localStorage.getItem("theme") || localStorage.getItem("theme-variant") || document.documentElement.getAttribute("data-theme");
  return stored === "light" ? "light" : "deep-field";
}

const LANGUAGES = ["en", "fr", "es", "ja"] as const;
const THEMES = [
  { value: "deep-field", path: "M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z", label: "settings.options.dark" },
  {
    value: "light",
    path: "M16.2 12a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 0 1 8.4 0ZM12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6",
    label: "settings.options.light",
  },
] as const;

export const Settings: Component = () => {
  const [theme, setTheme] = createSignal<ThemeSelection>("deep-field");

  onMount(() => {
    const read = () => {
      try {
        setTheme(readThemeSelection());
      } catch {
        setTheme("deep-field");
      }
    };
    read();
    // The header's quick toggle announces its changes this way.
    window.addEventListener("storage", read);
    onCleanup(() => window.removeEventListener("storage", read));
  });

  const chooseLanguage = (lang: (typeof LANGUAGES)[number]) => {
    try { localStorage.setItem("locale", lang); } catch {}
    setLocale(lang);
  };

  const chooseTheme = (value: ThemeSelection) => {
    try { localStorage.setItem("theme", value); } catch {}
    try { localStorage.setItem("theme-variant", value === "deep-field" ? "dark" : "light"); } catch {}
    document.documentElement.setAttribute("data-theme", value);
    setTheme(value);
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <Page>
      <div class="mx-auto w-full max-w-3xl px-4 py-2">
        <h1 class="mb-3 text-2xl font-bold">{t("settings.title")}</h1>

        <div class="flex flex-col gap-3">
          <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div class="flex items-center gap-2" role="group" aria-label={t("settings.language.title")}>
              <span class="text-sm text-[var(--text-muted)]">{t("settings.language.title")}</span>
              <For each={LANGUAGES}>
                {(lang) => (
                  <button
                    type="button"
                    class="ft-btn ft-choice"
                    aria-pressed={currentLocale() === lang}
                    aria-label={t(`settings.language.option.${lang}`)}
                    title={t(`settings.language.option.${lang}`)}
                    onClick={() => chooseLanguage(lang)}
                  >
                    <Icon name={`flag_${lang}`} size="w-5 h-4" />
                  </button>
                )}
              </For>
            </div>
            <div class="flex items-center gap-2" role="group" aria-label={t("settings.appearance.themeTitle")}>
              <span class="text-sm text-[var(--text-muted)]">{t("settings.appearance.themeTitle")}</span>
              <For each={THEMES}>
                {(option) => (
                  <button
                    type="button"
                    class="ft-btn ft-choice"
                    aria-pressed={theme() === option.value}
                    aria-label={t(option.label)}
                    title={t(option.label)}
                    onClick={() => chooseTheme(option.value)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d={option.path} />
                    </svg>
                  </button>
                )}
              </For>
            </div>
          </div>

          {/* Keyed on the language, which these read once. */}
          <Show when={currentLocale()} keyed>
            {(lang) => (
              <>
                <Card>
                  <IgnoreSettings lang={lang} />
                </Card>
                <Card>
                  <h2 class="mb-3 text-lg font-semibold">{t("settings.scan.title")}</h2>
                  <div class="ft-scan-wide">
                    <ScanSettings lang={lang} canFollowSymlinks={desktopPlatform.canFollowSymlinks} />
                  </div>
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
