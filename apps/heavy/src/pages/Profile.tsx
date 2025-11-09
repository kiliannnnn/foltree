import { Component, createSignal } from "solid-js";
import { Card, CardBody, CardTitle, Avatar, Badge } from "components";
import { t } from "../i18n";

export const Profile: Component = () => {
  const [name] = createSignal("Kilian Example");
  const [email] = createSignal("you@example.com");

  return (
    <div>
      <header class="flex items-center gap-4 mb-6">
        <Avatar class="w-16 h-16">K</Avatar>
        <div>
          <h1 class="text-2xl font-bold">{name()}</h1>
          <div class="flex items-center gap-2 mt-1">
            <Badge class="badge">{t('profile.proLabel')}</Badge>
            <span class="text-sm text-base-content/60">{email()}</span>
          </div>
        </div>
      </header>

      <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card class="bg-base-100 shadow md:col-span-2">
          <CardBody>
            <CardTitle>{t('profile.overviewTitle')}</CardTitle>
            <p class="text-base-content/70">{t('profile.overviewDescription')}</p>

            <div class="mt-4">
              <h3 class="text-sm text-base-content/60 mb-2">{t('profile.recentActivityHeader')}</h3>
              <ul class="space-y-2">
                <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                  <div>
                    <div class="font-medium">{t('activity.eveningRide')}</div>
                    <div class="text-sm text-base-content/60">{t('activity.eveningRideDetail')}</div>
                  </div>
                  <div class="text-sm font-semibold">{t('activity.eveningRideCalories')}</div>
                </li>
                <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                  <div>
                    <div class="font-medium">{t('activity.strengthTraining')}</div>
                    <div class="text-sm text-base-content/60">{t('activity.strengthTrainingDetail')}</div>
                  </div>
                  <div class="text-sm font-semibold">{t('activity.strengthTrainingCalories')}</div>
                </li>
              </ul>
            </div>
          </CardBody>
        </Card>

        <Card class="bg-base-100 shadow">
          <CardBody>
            <CardTitle>{t('profile.statsTitle')}</CardTitle>
            <div class="mt-2 grid grid-cols-1 gap-2">
              <div class="p-3 bg-base-200 rounded-md">
                <div class="text-sm text-base-content/60">{t('label.steps')}</div>
                <div class="text-xl font-semibold">8,320</div>
                <div class="text-xs text-base-content/50">{t('label.today')}</div>
              </div>
              <div class="p-3 bg-base-200 rounded-md">
                <div class="text-sm text-base-content/60">{t('label.calories')}</div>
                <div class="text-xl font-semibold">1,420 kcal</div>
                <div class="text-xs text-base-content/50">{t('label.burned')}</div>
              </div>
              <div class="p-3 bg-base-200 rounded-md">
                <div class="text-sm text-base-content/60">{t('label.sleep')}</div>
                <div class="text-xl font-semibold">7h 12m</div>
                <div class="text-xs text-base-content/50">{t('label.lastNight')}</div>
              </div>
            </div>
          </CardBody>
        </Card>
      </section>
    </div>
  );
};

export default Profile;
