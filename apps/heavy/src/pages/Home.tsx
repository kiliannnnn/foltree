import { Component } from "solid-js";
import { t } from "../i18n";
import { Badge, Button, Card, Progress, RadialProgress, Tooltip } from "@galaxy/ui";

export const Home: Component = () => {
  const metricClass = "rounded-lg bg-[var(--surface-sunken)] p-3";

  return (
    <div class="px-4 py-6">
      <header class="mb-6">
        <h1 class="text-3xl font-bold">{t('home.greeting')}</h1>
        <p class="text-[var(--text-muted)]">{t('home.subtitle')}</p>
      </header>

      <section class="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:grid-rows-2">
        <Card class="col-span-1 lg:col-span-2 lg:row-span-2" elevation="lg" padding="lg">
          <div class="flex flex-col gap-6">
            <div class="flex items-center justify-between gap-6">
              <div>
                <h2 class="text-2xl font-semibold">{t('home.setupTitle')}</h2>
                <p class="text-[var(--text-muted)]">{t('home.setupSubtitle')}</p>
              </div>
              <RadialProgress value={70} size="5.5rem" thickness="12px">70%</RadialProgress>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <div class="text-sm text-[var(--text-muted)]">{t('home.setupProgressLabel')}</div>
                <div class="text-sm font-semibold">{t('home.setupProgressValue')}</div>
              </div>
              <Progress value={70} max={100} size="lg" />
            </div>

            <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div class={metricClass}>
                <div class="text-sm text-[var(--text-muted)]">{t('label.components')}</div>
                <div class="text-xl font-bold">48</div>
              </div>
              <div class={metricClass}>
                <div class="text-sm text-[var(--text-muted)]">{t('label.integrations')}</div>
                <div class="text-xl font-bold">12</div>
              </div>
              <div class={metricClass}>
                <div class="text-sm text-[var(--text-muted)]">{t('label.themes')}</div>
                <div class="text-xl font-bold">3</div>
              </div>
              <div class={metricClass}>
                <div class="text-sm text-[var(--text-muted)]">{t('label.languages')}</div>
                <div class="text-xl font-bold">4</div>
              </div>
            </div>
          </div>
        </Card>

        <Card padding="md">
          <h2 class="text-lg font-semibold">{t('home.quickStartTitle')}</h2>
          <div class="text-sm text-[var(--text-muted)] mb-3">{t('home.quickStartSubtitle')}</div>
          <div class="flex items-center gap-3">
            <Tooltip content={t('button.newProject') as string}>
              <Button size="sm">{t('button.newProject')}</Button>
            </Tooltip>
            <Tooltip content={t('button.docs') as string}>
              <Button variant="ghost" size="sm">{t('button.docs')}</Button>
            </Tooltip>
          </div>
        </Card>

        <Card padding="md">
          <h2 class="text-lg font-semibold">{t('home.releaseTitle')}</h2>
          <div class="text-sm text-[var(--text-muted)] mb-3">{t('home.releaseSubtitle')}</div>
          <Progress value={40} max={100} size="sm" />
        </Card>

        <Card class="col-span-1 lg:col-span-3">
          <h2 class="text-lg font-semibold">{t('home.recentActivityTitle')}</h2>
          <ul class="mt-4 space-y-3">
            <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
              <div>
                <div class="font-medium">{t('activity.scaffold')}</div>
                <div class="text-sm text-[var(--text-muted)]">{t('activity.scaffoldDetail')}</div>
              </div>
              <Badge variant="success">{t('activity.scaffoldStatus')}</Badge>
            </li>
            <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
              <div>
                <div class="font-medium">{t('activity.themeSwitch')}</div>
                <div class="text-sm text-[var(--text-muted)]">{t('activity.themeSwitchDetail')}</div>
              </div>
            </li>
            <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
              <div>
                <div class="font-medium">{t('activity.localeAdded')}</div>
                <div class="text-sm text-[var(--text-muted)]">{t('activity.localeAddedDetail')}</div>
              </div>
            </li>
          </ul>
        </Card>
      </section>
    </div>
  );
};

export default Home;
