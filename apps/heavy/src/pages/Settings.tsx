import { Component, createSignal, onMount, onCleanup } from "solid-js";
import { Card, CardBody, CardTitle, Toggle, Input, Select, Button, Range, Progress, Tooltip } from "components";
import { t, currentLocale, setLocale } from "../i18n";

type ThemeSelection = string;

export const Settings: Component = () => {
  const [autoSync, setAutoSync] = createSignal(true);
  const [displayName, setDisplayName] = createSignal("Athlete");
  const [units, setUnits] = createSignal("metric");
  const [dailyGoal, setDailyGoal] = createSignal(8000);
  const [saved, setSaved] = createSignal(false);
  const [themeSelection, setThemeSelection] = createSignal<ThemeSelection>('light');
  const [langSelection, setLangSelection] = createSignal<string>('en');

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  onMount(() => {
    // compose is no longer needed in the simplified theme flow

    try {
      // for simplified app we only care about the variant (light/dark)
      const variant = localStorage.getItem('theme-variant') || document.documentElement.getAttribute('data-theme');
      setThemeSelection((variant as string) ?? 'light');
    } catch (e) {
      setThemeSelection(document.documentElement.getAttribute('data-theme') || 'light');
    }

    const onStorage = () => {
      try {
        const variant = localStorage.getItem('theme-variant') || document.documentElement.getAttribute('data-theme');
        setThemeSelection((variant as string) ?? 'light');
      } catch (e) {
        setThemeSelection(document.documentElement.getAttribute('data-theme') || 'light');
      }
    };

    window.addEventListener('storage', onStorage);
    onCleanup(() => window.removeEventListener('storage', onStorage));
  });

  // initialize language selection from storage or currentLocale
  onMount(() => {
    try {
      const stored = localStorage.getItem('locale');
      setLangSelection(stored ?? currentLocale() ?? 'en');
    } catch (e) {
      setLangSelection(currentLocale() ?? 'en');
    }

    const onStorageLang = () => {
      try {
        const s = localStorage.getItem('locale');
        setLangSelection(s ?? currentLocale() ?? 'en');
      } catch (e) {
        setLangSelection(currentLocale() ?? 'en');
      }
    };

    window.addEventListener('storage', onStorageLang);
    onCleanup(() => window.removeEventListener('storage', onStorageLang));
  });

  return (
    <div>
  <h1 class="text-2xl font-bold mb-4">{t('settings.title')}</h1>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card class="bg-base-100 shadow">
          <CardBody>
            <CardTitle class="mb-2">{t('settings.account.title')}</CardTitle>
            <div class="grid gap-3">
              <Input class="input input-bordered w-full" placeholder={t('settings.account.displayNamePlaceholder')} value={displayName()} onInput={(e) => setDisplayName((e.target as HTMLInputElement).value)} />
              <Select class="w-full" value={units()} onInput={(e) => setUnits((e.target as HTMLSelectElement).value as any)}>
                <option value="metric">{t('settings.account.units.metric')}</option>
                <option value="imperial">{t('settings.account.units.imperial')}</option>
              </Select>
            </div>
          </CardBody>
        </Card>

        {/* Language card */}
        <Card class="bg-base-100 shadow">
          <CardBody>
            <CardTitle class="mb-2">{t('settings.language.title')}</CardTitle>
            <div>
              <div class="font-medium">{t('settings.language.defaultLabel')}</div>
              <div class="text-sm text-base-content/60">{t('settings.language.defaultDescription')}</div>
              <div class="mt-2">
                <Select
                  class="w-full"
                  value={langSelection()}
                  onInput={(e: any) => {
                    const v = (e.target as HTMLSelectElement).value as any;
                    try { localStorage.setItem('locale', v); } catch (err) {}
                    try { setLocale(v); } catch (err) {}
                    setLangSelection(v);
                  }}
                >
                  <option value="en">{t('settings.language.option.en')}</option>
                  <option value="fr">{t('settings.language.option.fr')}</option>
                  <option value="es">{t('settings.language.option.es')}</option>
                  <option value="ja">{t('settings.language.option.ja')}</option>
                </Select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Theme card */}
        <Card class="bg-base-100 shadow">
          <CardBody>
            <CardTitle class="mb-2">{t('settings.appearance.themeTitle')}</CardTitle>
            <div>
              <div class="font-medium">{t('settings.appearance.defaultThemeLabel')}</div>
              <div class="text-sm text-base-content/60">{t('settings.appearance.defaultThemeDescription')}</div>
              <div class="mt-2">
                <Select
                  class="w-full"
                  value={themeSelection()}
                  onInput={(e: any) => {
                    const val = (e.target as HTMLSelectElement).value as 'light' | 'dark';
                    try { localStorage.setItem('theme', 'default'); } catch (err) {}
                    try { localStorage.setItem('theme-variant', val); } catch (err) {}
                    try { document.documentElement.setAttribute('data-theme', val); } catch (err) {}
                    setThemeSelection(val);
                    window.dispatchEvent(new Event('storage'));
                  }}
                >
                  <option value="light">{t('settings.options.light')}</option>
                  <option value="dark">{t('settings.options.dark')}</option>
                </Select>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card class="bg-base-100 shadow md:col-span-2">
          <CardBody>
            <CardTitle class="mb-2">{t('settings.tracking.title')}</CardTitle>
            <div class="grid gap-4">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <div class="font-medium">{t('settings.tracking.dailyStepGoalLabel')}</div>
                    <div class="text-sm text-base-content/60">{t('settings.tracking.dailyStepGoalDescription')}</div>
                  </div>
                  <div class="font-semibold">{t('settings.tracking.dailyStepGoalValue', { n: dailyGoal() })}</div>
                </div>
                <Range min={1000} max={20000} value={dailyGoal()} onInput={(e: any) => setDailyGoal(Number(e.target.value))} />
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <div class="font-medium">{t('settings.tracking.syncProgressLabel')}</div>
                  <div class="text-sm text-base-content/60">{autoSync() ? t('settings.tracking.auto') : t('settings.tracking.manual')}</div>
                </div>
                <Progress value={autoSync() ? 100 : 20} class="progress-sm" />
                <div class="mt-2">
                  <Toggle checked={autoSync()} onChange={(e:any)=> setAutoSync(e.target?.checked ?? !autoSync())} />
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div class="mt-6 flex items-center gap-3">
        <Tooltip tip={t('settings.saveButton') as string}>
          <Button class="btn btn-primary" onClick={save}>{t('settings.saveButton')}</Button>
        </Tooltip>

        <Tooltip tip={t('settings.resetButton') as string}>
          <Button class="btn btn-ghost" onClick={() => { setDisplayName('Athlete'); setUnits('metric'); setDailyGoal(8000); }}>{t('settings.resetButton')}</Button>
        </Tooltip>

        {saved() && <div class="text-sm text-success">{t('settings.savedText')}</div>}
      </div>
    </div>
  );
};

export default Settings;
