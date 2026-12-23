import { Component, For } from "solid-js";
import { Button, Card, Icon } from "@galaxy/ui";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Page } from "../components/Page";
import { t } from "../i18n";

const REPO = "https://github.com/kiliannnnn/foltree";

export const About: Component = () => {
  const version = (import.meta as any).env?.VITE_APP_VERSION ?? "3.2.0";

  return (
    <Page>
    <div class="mx-auto w-full max-w-3xl px-4 py-4">
      <div class="mb-6 flex items-center gap-4">
        <img src="/foltree.svg" alt="" width="56" height="56" />
        <div>
          <h1 class="text-2xl font-bold">Foltree</h1>
          <p class="text-[var(--text-muted)]">{t("about.tagline")}</p>
        </div>
      </div>

      <div class="grid gap-4">
        <Card>
          <h2 class="mb-2 text-lg font-semibold">{t("about.how.title")}</h2>
          <ul class="list-disc space-y-1 pl-5 text-[var(--text-muted)]">
            <For each={[1, 2, 3, 4]}>{(n) => <li>{t(`about.how.${n}`)}</li>}</For>
          </ul>
        </Card>

        <Card>
          <h2 class="mb-2 text-lg font-semibold">{t("about.cli.title")}</h2>
          <p class="mb-3 text-[var(--text-muted)]">{t("about.cli.description")}</p>
          <pre class="overflow-x-auto rounded-[var(--radius-md)] bg-[var(--surface-sunken)] p-3 font-mono text-sm">
            {"foltree scan . -f md > STRUCTURE.md\npbpaste | foltree build -o ./new-project"}
          </pre>
        </Card>

        <div class="flex items-center justify-between gap-3 text-sm text-[var(--text-muted)]">
          <span>
            {t("version.prefix") ?? "v"}
            {version}
          </span>
          <Button variant="secondary" size="sm" onClick={() => openUrl(REPO)} iconLeft={<Icon name="github" size="w-4 h-4" />}>
            {t("about.source")}
          </Button>
        </div>
      </div>
    </div>
    </Page>
  );
};

export default About;
