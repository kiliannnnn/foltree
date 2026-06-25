import { Component } from "solid-js";
import { t } from "../i18n";
import { Button, Card, Progress, RadialProgress, Tooltip } from "@galaxy/ui";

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
                <h2 class="text-2xl font-semibold">{t('home.weeklySummaryTitle')}</h2>
                <p class="text-[var(--text-muted)]">{t('home.weeklySummarySubtitle')}</p>
              </div>
              <RadialProgress value={72} size="5.5rem" thickness="12px">72%</RadialProgress>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <div class="text-sm text-[var(--text-muted)]">{t('home.weeklyGoalLabel')}</div>
                <div class="text-sm font-semibold">{t('home.weeklyGoalValue')}</div>
              </div>
              <Progress value={60} max={100} size="lg" />
            </div>

            <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div class={metricClass}>
                <div class="text-sm text-[var(--text-muted)]">{t('label.calories')}</div>
                <div class="text-xl font-bold">1,420 kcal</div>
              </div>
              <div class={metricClass}>
                <div class="text-sm text-[var(--text-muted)]">{t('label.steps')}</div>
                <div class="text-xl font-bold">8,320</div>
              </div>
              <div class={metricClass}>
                <div class="text-sm text-[var(--text-muted)]">{t('label.sleep')}</div>
                <div class="text-xl font-bold">7h 12m</div>
              </div>
              <div class={metricClass}>
                <div class="text-sm text-[var(--text-muted)]">{t('label.activeMin')}</div>
                <div class="text-xl font-bold">42</div>
              </div>
            </div>
          </div>
        </Card>

        <Card padding="md">
          <h2 class="text-lg font-semibold">{t('home.nextWorkoutTitle')}</h2>
          <div class="text-sm text-[var(--text-muted)] mb-3">{t('home.nextWorkoutSubtitle')}</div>
          <div class="flex items-center gap-3">
            <Tooltip content={t('button.start') as string}>
              <Button size="sm">{t('button.start')}</Button>
            </Tooltip>
            <Tooltip content={t('button.schedule') as string}>
              <Button variant="ghost" size="sm">{t('button.schedule')}</Button>
            </Tooltip>
          </div>
        </Card>

        <Card padding="md">
          <h2 class="text-lg font-semibold">{t('home.weeklyTargetTitle')}</h2>
          <div class="text-sm text-[var(--text-muted)] mb-3">{t('home.weeklyTargetSubtitle')}</div>
          <Progress value={40} max={100} size="sm" />
        </Card>

        <Card class="col-span-1 lg:col-span-3">
          <h2 class="text-lg font-semibold">{t('home.recentActivityTitle')}</h2>
          <ul class="mt-4 space-y-3">
            <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
              <div>
                <div class="font-medium">{t('activity.morningRun')}</div>
                <div class="text-sm text-[var(--text-muted)]">{t('activity.morningRunDetail')}</div>
              </div>
              <div class="text-sm font-semibold">{t('activity.morningRunCalories')}</div>
            </li>
            <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
              <div>
                <div class="font-medium">{t('activity.hiit')}</div>
                <div class="text-sm text-[var(--text-muted)]">{t('activity.hiitDetail')}</div>
              </div>
              <div class="text-sm font-semibold">{t('activity.hiitCalories')}</div>
            </li>
            <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
              <div>
                <div class="font-medium">{t('activity.yoga')}</div>
                <div class="text-sm text-[var(--text-muted)]">{t('activity.yogaDetail')}</div>
              </div>
              <div class="text-sm font-semibold">{t('activity.recovery')}</div>
            </li>
          </ul>
        </Card>
      </section>
    </div>
  );
};

export default Home;
