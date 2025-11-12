import { Component } from "solid-js";
import { t } from "../i18n";
import { Card, CardBody, CardTitle, Tooltip } from "components";
import { RadialProgress } from "components";
import { Progress } from "components";

export const Home: Component = () => {
  return (
    <div class="px-4 py-6">
      <header class="mb-6">
        <h1 class="text-3xl font-bold">{t('home.greeting')}</h1>
        <p class="text-base-content/60">{t('home.subtitle')}</p>
      </header>

      <section class="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:grid-rows-2">
        {/* Large overview */}
        <Card class="col-span-1 lg:col-span-2 lg:row-span-2 bg-base-100 shadow-lg">
          <CardBody class="flex flex-col gap-6 p-6">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-2xl font-semibold">{t('home.weeklySummaryTitle')}</h2>
                <p class="text-base-content/60">{t('home.weeklySummarySubtitle')}</p>
              </div>

              <div class="flex items-center gap-6">
                <RadialProgress value={72} size="5.5rem" thickness="12%">72%</RadialProgress>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <div class="text-sm text-base-content/60">{t('home.weeklyGoalLabel')}</div>
                <div class="text-sm font-semibold">{t('home.weeklyGoalValue')}</div>
              </div>
              <Progress value={60} max={100} class="progress-lg progress-primary" />
            </div>

            <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div class="p-3 bg-base-200 rounded-lg">
                <div class="text-sm text-base-content/60">{t('label.calories')}</div>
                <div class="text-xl font-bold">1,420 kcal</div>
              </div>
              <div class="p-3 bg-base-200 rounded-lg">
                <div class="text-sm text-base-content/60">{t('label.steps')}</div>
                <div class="text-xl font-bold">8,320</div>
              </div>
              <div class="p-3 bg-base-200 rounded-lg">
                <div class="text-sm text-base-content/60">{t('label.sleep')}</div>
                <div class="text-xl font-bold">7h 12m</div>
              </div>
              <div class="p-3 bg-base-200 rounded-lg">
                <div class="text-sm text-base-content/60">{t('label.activeMin')}</div>
                <div class="text-xl font-bold">42</div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Small stat cards */}
        <Card class="bg-base-100 shadow">
          <CardBody class="p-4">
            <CardTitle>{t('home.nextWorkoutTitle')}</CardTitle>
            <div class="text-sm text-base-content/60 mb-2">{t('home.nextWorkoutSubtitle')}</div>
              <div class="flex items-center gap-3">
              <Tooltip tip={t('button.start') as string}>
                <button class="btn btn-primary btn-sm">{t('button.start')}</button>
              </Tooltip>
              <Tooltip tip={t('button.schedule') as string}>
                <button class="btn btn-ghost btn-sm">{t('button.schedule')}</button>
              </Tooltip>
            </div>
          </CardBody>
        </Card>

        <Card class="bg-base-100 shadow">
          <CardBody class="p-4">
            <CardTitle>{t('home.weeklyTargetTitle')}</CardTitle>
            <div class="text-sm text-base-content/60 mb-2">{t('home.weeklyTargetSubtitle')}</div>
            <Progress value={40} max={100} class="progress-sm progress-accent" />
          </CardBody>
        </Card>

        {/* Recent workouts / activity */}
        <Card class="col-span-1 lg:col-span-3 bg-base-100 shadow">
          <CardBody>
            <CardTitle>{t('home.recentActivityTitle')}</CardTitle>
            <ul class="mt-4 space-y-3">
              <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                <div>
                  <div class="font-medium">{t('activity.morningRun')}</div>
                  <div class="text-sm text-base-content/60">{t('activity.morningRunDetail')}</div>
                </div>
                <div class="text-sm font-semibold">{t('activity.morningRunCalories')}</div>
              </li>
              <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                <div>
                  <div class="font-medium">{t('activity.hiit')}</div>
                  <div class="text-sm text-base-content/60">{t('activity.hiitDetail')}</div>
                </div>
                <div class="text-sm font-semibold">{t('activity.hiitCalories')}</div>
              </li>
              <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                <div>
                  <div class="font-medium">{t('activity.yoga')}</div>
                  <div class="text-sm text-base-content/60">{t('activity.yogaDetail')}</div>
                </div>
                <div class="text-sm font-semibold">{t('activity.recovery')}</div>
              </li>
            </ul>
          </CardBody>
        </Card>
      </section>
    </div>
  );
};

export default Home;
