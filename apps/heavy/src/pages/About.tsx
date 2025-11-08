import { Component } from "solid-js";
import { Card, CardBody, CardTitle, Avatar, Badge, Button } from "components";
import { t } from "../i18n";

export const About: Component = () => {
  return (
    <div>
  <h1 class="text-2xl font-bold mb-4">{t('about.title')}</h1>

      <div class="grid gap-4 md:grid-cols-3">
        <Card class="bg-base-100 shadow col-span-1">
          <CardBody class="items-center text-center">
            <Avatar class="w-24 h-24 mb-3" />
            <h2 class="text-lg font-semibold">{t('about.card.name')}</h2>
            <p class="text-sm text-base-content/70 mt-2">{t('about.card.description')}</p>

            <div class="mt-3 flex gap-2">
              <Badge class="badge-primary">{t('about.badges.openSource')}</Badge>
              <Badge class="badge-accent">{t('about.badges.tauri')}</Badge>
            </div>

            <Button class="btn-sm btn-primary mt-4">{t('about.card.getStarted')}</Button>
          </CardBody>
        </Card>

        <div class="md:col-span-2 grid gap-4">
          <Card class="bg-base-100 shadow">
            <CardBody>
              <CardTitle>{t('about.mission.title')}</CardTitle>
              <p class="text-base-content/70">{t('about.mission.description')}</p>
            </CardBody>
          </Card>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card class="bg-base-100 shadow">
              <CardBody>
                <CardTitle>{t('about.features.title')}</CardTitle>
                <ul class="mt-2 space-y-2 text-sm text-base-content/70">
                  <li>• {t('about.features.items.1')}</li>
                  <li>• {t('about.features.items.2')}</li>
                  <li>• {t('about.features.items.3')}</li>
                </ul>
              </CardBody>
            </Card>

            <Card class="bg-base-100 shadow">
              <CardBody>
                <CardTitle>{t('about.contributors.title')}</CardTitle>
                <div class="flex items-center gap-2 mt-2">
                  <Avatar class="w-8 h-8" />
                  <Avatar class="w-8 h-8" />
                  <Avatar class="w-8 h-8" />
                  <span class="text-sm text-base-content/70">{t('about.contributors.andYou')}</span>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
