import { Component, createSignal, onCleanup, onMount } from "solid-js";
import { Card, Input, Progress, Select, Slider, Switch } from "@galaxy/ui";
import { currentLocale, setLocale, t } from "../i18n";

type ThemeSelection = "light" | "deep-field";

function readThemeSelection(): ThemeSelection {
  const stored = localStorage.getItem("theme") || localStorage.getItem("theme-variant") || document.documentElement.getAttribute("data-theme");
  return stored === "dark" || stored === "deep-field" ? "deep-field" : "light";
}

export const Settings: Component = () => {
  const [autoSync, setAutoSync] = createSignal(true);
  const [displayName, setDisplayName] = createSignal("Athlete");
  const [units, setUnits] = createSignal("metric");
  const [dailyGoal, setDailyGoal] = createSignal(8000);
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
          <div class="grid gap-3">
            <Input placeholder={t("settings.account.displayNamePlaceholder")} value={displayName()} onInput={(event) => setDisplayName(event.currentTarget.value)} />
            <Select
              value={units()}
              onInput={(event) => setUnits(event.currentTarget.value)}
              options={[
                { value: "metric", label: t("settings.account.units.metric") },
                { value: "imperial", label: t("settings.account.units.imperial") },
              ]}
            />
          </div>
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

        <Card class="md:col-span-2">
          <h2 class="mb-3 text-lg font-semibold">{t("settings.tracking.title")}</h2>
          <div class="grid gap-4">
            <div>
              <div class="mb-3 flex items-center justify-between gap-3">
                <div>
                  <div class="font-medium">{t("settings.tracking.dailyStepGoalLabel")}</div>
                  <div class="text-sm text-[var(--text-muted)]">{t("settings.tracking.dailyStepGoalDescription")}</div>
                </div>
                <div class="font-semibold">{t("settings.tracking.dailyStepGoalValue", { n: dailyGoal() })}</div>
              </div>
              <Slider min={1000} max={20000} value={dailyGoal()} onChange={setDailyGoal} />
            </div>

            <div>
              <div class="mb-3 flex items-center justify-between gap-3">
                <div class="font-medium">{t("settings.tracking.syncProgressLabel")}</div>
                <div class="text-sm text-[var(--text-muted)]">{autoSync() ? t("settings.tracking.auto") : t("settings.tracking.manual")}</div>
              </div>
              <Progress value={autoSync() ? 100 : 20} size="sm" />
              <div class="mt-3">
                <Switch checked={autoSync()} onChange={(event) => setAutoSync(event.currentTarget.checked)} />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
