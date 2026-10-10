import { Component } from "solid-js";
import { Avatar, Button, Card } from "@galaxy/ui";
import { t } from "../i18n";

export const About: Component = () => {
  return (
    <div class="px-4 py-6">
      <h1 class="mb-4 text-2xl font-bold">{t("about.title")}</h1>

      <div class="grid gap-4 md:grid-cols-3">
        <Card class="col-span-1">
          <div class="flex flex-col items-center text-center">
            <Avatar name="Galaxy" size="xl" />
            <h2 class="mt-3 text-lg font-semibold">{t("about.card.name")}</h2>
            <p class="mt-2 text-sm text-[var(--text-muted)]">{t("about.card.description")}</p>
            <Button class="mt-4" size="sm">{t("about.card.getStarted")}</Button>
          </div>
        </Card>

        <div class="grid gap-4 md:col-span-2">
          <Card>
            <h2 class="text-lg font-semibold">{t("about.mission.title")}</h2>
            <p class="mt-2 text-[var(--text-muted)]">{t("about.mission.description")}</p>
          </Card>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card>
              <h2 class="text-lg font-semibold">{t("about.features.title")}</h2>
              <ul class="mt-2 space-y-2 text-sm text-[var(--text-muted)]">
                <li>• {t("about.features.items.1")}</li>
                <li>• {t("about.features.items.2")}</li>
                <li>• {t("about.features.items.3")}</li>
              </ul>
            </Card>

            <Card>
              <h2 class="text-lg font-semibold">{t("about.contributors.title")}</h2>
              <div class="mt-3 flex items-center gap-2">
                <Avatar name="A" size="sm" />
                <Avatar name="B" size="sm" />
                <Avatar name="C" size="sm" />
                <span class="text-sm text-[var(--text-muted)]">{t("about.contributors.andYou")}</span>
              </div>
            </Card>
          </div>
        </div>
      </div>

    </div>
  );
};

export default About;
