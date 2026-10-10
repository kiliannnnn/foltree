import { Component, For, JSX } from "solid-js";
import { A } from "@solidjs/router";
import { Icon, Tooltip } from "@galaxy/ui";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { ThemeToggle } from "@galaxy/ui";
import RouteObserver from "../lib/RouteObserver";
import { NAV_LINKS } from "../lib/links";
import { currentLocale, setLocale, t } from "../i18n";

type Props = { children: JSX.Element };

export const Main: Component<Props> = (props) => {
  const navLinkClass = "group flex items-center gap-2 rounded-md p-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)]";
  const activeClass = "active bg-[var(--accent-subtle)] text-[var(--accent-subtle-fg)]";
  const dockLinkClass = "group inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)]";

  return (
    <div class="flex min-h-dvh overflow-x-hidden bg-[var(--bg)] text-[var(--text)]">
      <aside class="fixed left-0 top-0 z-10 hidden h-dvh flex-col gap-4 border-r border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_78%,transparent)] p-3 shadow-sm backdrop-blur-md transition-all duration-200 sm:flex sm:w-16 md:w-44 lg:w-56 xl:w-64">
        <div class="flex items-center gap-3 px-2">
          <Icon name="galaxy" class="h-8 w-8" />
          <div class="hidden text-lg font-bold md:block">Foltree</div>
        </div>

        <nav class="mt-4 flex-1 overflow-y-auto">
          <ul class="grid gap-1">
            <For each={NAV_LINKS}>
              {(link) => (
                <li>
                  <A href={link.href} class={navLinkClass} activeClass={activeClass} end>
                    <Tooltip content={<span>{t(`nav.${link.key}`) ?? link.label}</span>} placement="right">
                      <span class="inline-flex items-center gap-2">
                        <Icon class="icon_outline h-6 w-6" name={link.icon} />
                        <Icon class="icon_filled h-6 w-6" name={link.iconFilled} />
                        <span class="hidden md:inline">{t(`nav.${link.key}`) ?? link.label}</span>
                      </span>
                    </Tooltip>
                  </A>
                </li>
              )}
            </For>
          </ul>
        </nav>

        <div class="mt-auto px-2 text-sm opacity-90">
          <div class="flex flex-col gap-2">
            <div class="flex flex-col items-center gap-3 md:flex-row">
              <Tooltip content={<span>{t("settings.language.title") ?? "Language"}</span>} placement="top">
                <LanguageSwitcher value={currentLocale} onChange={(locale) => setLocale(locale as any)} class="px-0" />
              </Tooltip>

              <Tooltip content={<span>{t("settings.appearance.title") ?? "Theme"}</span>} placement="top">
                <ThemeToggle />
              </Tooltip>
            </div>

            <div class="hidden text-xs text-[var(--text-muted)] md:block">
              {t("version.prefix") ?? "v"}
              {(import.meta as any).env?.VITE_APP_VERSION ?? "dev"}
            </div>
          </div>
        </div>
      </aside>

      <div class="hidden shrink-0 sm:block sm:w-16 md:w-44 lg:w-56 xl:w-64" />

      <div class="fixed bottom-0 left-0 right-0 z-10 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:hidden">
        <div class="mx-auto flex max-w-3xl flex-nowrap items-center justify-around gap-2 overflow-x-auto rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] p-2 shadow-lg backdrop-blur-md">
          <For each={NAV_LINKS}>
            {(link) =>
              link.showInDock !== false && (
                <Tooltip content={<span>{t(`nav.${link.key}`) ?? link.label}</span>} placement="top">
                  <A href={link.href} class={dockLinkClass} activeClass={activeClass} end aria-label={link.label}>
                    <Icon class="icon_outline h-6 w-6" name={link.icon} />
                    <Icon class="icon_filled h-6 w-6" name={link.iconFilled} />
                  </A>
                </Tooltip>
              )
            }
          </For>
        </div>
      </div>

      <main class="mx-auto max-w-7xl flex-1 pb-[calc(env(safe-area-inset-bottom)+3rem)] sm:pb-0">
        {props.children}
      </main>

      <RouteObserver />
    </div>
  );
};

export default Main;
