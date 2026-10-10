import { Component, For, JSX } from "solid-js";
import { A } from "@solidjs/router";
import { Icon, ThemeToggle, Tooltip } from "@galaxy/ui";
import RouteObserver from "../lib/RouteObserver";
import { NAV_LINKS } from "../lib/links";
import { t } from "../i18n";

type Props = { children: JSX.Element };

export const Main: Component<Props> = (props) => {
  const linkClass =
    "group inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)]";
  const activeClass = "active bg-[var(--accent-subtle)] text-[var(--accent-subtle-fg)]";

  return (
    <div class="flex h-dvh overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      <aside class="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-[var(--border)] bg-[var(--surface)] py-3">
        <Icon name="foltree" class="mb-3 h-7 w-7 text-[var(--accent)]" />
        <nav class="flex flex-1 flex-col items-center gap-1">
          <For each={NAV_LINKS}>
            {(link) => (
              <Tooltip content={<span>{t(`nav.${link.key}`) ?? link.label}</span>} placement="right">
                <A href={link.href} class={linkClass} activeClass={activeClass} end aria-label={t(`nav.${link.key}`) ?? link.label}>
                  <Icon class="icon_outline h-5 w-5" name={link.icon} />
                  <Icon class="icon_filled h-5 w-5" name={link.iconFilled} />
                </A>
              </Tooltip>
            )}
          </For>
        </nav>
        <Tooltip content={<span>{t("settings.appearance.title") ?? "Theme"}</span>} placement="right">
          <ThemeToggle />
        </Tooltip>
      </aside>

      <main class="flex min-w-0 flex-1 flex-col overflow-y-auto">{props.children}</main>

      <RouteObserver />
    </div>
  );
};

export default Main;
