import { Component, createSignal } from "solid-js";
import { Card, CardBody, CardTitle, Toggle, Input, Select, Button, Checkbox, Range, Progress, Theme } from "components";
import { t } from "../i18n";

export const Settings: Component = () => {
  const [autoSync, setAutoSync] = createSignal(true);
  const [displayName, setDisplayName] = createSignal("Athlete");
  const [units, setUnits] = createSignal("metric");
  const [dailyGoal, setDailyGoal] = createSignal(8000);
  const [saved, setSaved] = createSignal(false);

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div>
  <h1 class="text-2xl font-bold mb-4">{t('settings.title')}</h1>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card class="bg-base-100 shadow">
          <CardBody>
            <CardTitle class="mb-2">{t('settings.appearance.title')}</CardTitle>
            <div class="flex items-center justify-between mb-3">
              <div>
                <div class="font-medium">{t('settings.appearance.darkModeLabel')}</div>
                <div class="text-sm text-base-content/60">{t('settings.appearance.darkModeDescription')}</div>
              </div>
              <div>
                <Theme />
                {/* <Toggle checked={darkMode()} onChange={(e: any) => setDarkMode(e.target?.checked ?? !darkMode())} /> */}
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium">{t('settings.appearance.compactUILabel')}</div>
                <div class="text-sm text-base-content/60">{t('settings.appearance.compactUIDescription')}</div>
              </div>
              <div>
                <Checkbox checked={false} />
              </div>
            </div>
          </CardBody>
        </Card>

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
        <Button class="btn btn-primary" onClick={save}>{t('settings.saveButton')}</Button>
        <Button class="btn btn-ghost" onClick={() => { setDisplayName('Athlete'); setUnits('metric'); setDailyGoal(8000); }}>{t('settings.resetButton')}</Button>
        {saved() && <div class="text-sm text-success">{t('settings.savedText')}</div>}
      </div>
    </div>
  );
};

export default Settings;
