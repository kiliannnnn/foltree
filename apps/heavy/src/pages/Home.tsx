import { Component, createMemo } from "solid-js";
import { A, useNavigate } from "@solidjs/router";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Icon, ThemeToggle, type Command } from "@galaxy/ui";
import { Workbench } from "workbench";
import { Brand } from "../components/Brand";
import { currentLocale, t } from "../i18n";
import { NAV_LINKS } from "../lib/links";
import { desktopPlatform } from "../lib/platform";

export const Home: Component = () => {
  const navigate = useNavigate();
  const setTitle = (name: string | null) => {
    getCurrentWindow()
      .setTitle(name ? `${name} — Foltree` : "Foltree")
      .catch(() => undefined);
  };

  const commands = createMemo<Command[]>(() =>
    NAV_LINKS.map((link) => ({
      id: `go-${link.key}`,
      label: t(`nav.${link.key}`) ?? link.label,
      group: t("nav.goTo"),
      onSelect: () => navigate(link.href),
    })),
  );

  const actions = (
    <>
      {NAV_LINKS.map((link) => (
        <A href={link.href} class="ft-btn !bg-[var(--surface)] !px-2.5" aria-label={t(`nav.${link.key}`) ?? link.label} title={t(`nav.${link.key}`) ?? link.label}>
          <Icon name={link.icon} size="w-4 h-4" />
        </A>
      ))}
      <ThemeToggle size="sm" />
    </>
  );

  return (
    <div class="ft-route ft-fade flex min-h-0 flex-1 flex-col">
      <Workbench
        platform={desktopPlatform}
        lang={currentLocale()}
        onTitle={setTitle}
        brand={<Brand />}
        actions={actions}
        commands={commands()}
        onOpenFilters={() => navigate("/settings")}
        class="min-h-0 flex-1"
      />
    </div>
  );
};

export default Home;
