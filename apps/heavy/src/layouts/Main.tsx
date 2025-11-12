import { Component, JSX, For } from "solid-js";
import { A } from "@solidjs/router";
import RouteObserver from "../lib/RouteObserver";
import { Icon, Theme, LanguageSwitcher, Tooltip } from "components";
import { NAV_LINKS } from "../lib/links";
import { t, currentLocale, setLocale } from "../i18n";

type Props = { children: JSX.Element };

export const Main: Component<Props> = (props) => {
  return (
    <div class="min-h-dvh bg-base-200 flex overflow-x-hidden">
      {/* Sidebar */}
      <aside class="hidden sm:flex sm:flex-col p-3 gap-4 transition-all duration-200 sm:w-16 md:w-44 lg:w-56 xl:w-64 bg-base-100/60 backdrop-blur-md shadow-slate-700/10 fixed top-0 left-0 h-dvh z-10">
        <div class="flex items-center gap-3 px-2">
          <Icon name="galaxy" class="w-8 h-8" />
          <div class="hidden md:block font-bold text-lg">Galaxy</div>
        </div>

        <nav class="flex-1 mt-4 overflow-y-auto">
          <ul class="menu menu-vertical p-1 gap-1">
            <For each={NAV_LINKS}>
              {(link) => (
                <li>
                  <A href={link.href} class="p-1" activeClass="active" end>
                    <Tooltip
                      content={<span>{t(`nav.${link.key}`) ?? link.label}</span>}
                      class="p-1"
                      placement="right"
                    >
                      <Icon class="icon_outline" name={link.icon} />
                      <Icon class="icon_filled" name={link.iconFilled} />
                      <span class="hidden md:inline pl-1">
                        {t(`nav.${link.key}`) ?? link.label}
                      </span>
                    </Tooltip>
                  </A>
                </li>
              )}
            </For>
          </ul>
        </nav>

        <div class="mt-auto text-sm px-2 opacity-80">
          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-3 flex-col md:flex-row">
              <Tooltip
                content={<span>{t("settings.language.title") ?? "Language"}</span>}
                placement="top"
              >
                <LanguageSwitcher
                  value={currentLocale}
                  onChange={(l) => setLocale(l as any)}
                  class="px-0"
                />
              </Tooltip>

              <Tooltip
                content={<span>{t("settings.appearance.title") ?? "Theme"}</span>}
                placement="top"
              >
                <Theme />
              </Tooltip>
            </div>

            <div class="hidden md:block text-xs opacity-80">
              {t("version.prefix") ?? "v"}
              {(import.meta as any).env?.VITE_APP_VERSION ?? "dev"}
            </div>
          </div>
        </div>
      </aside>

      {/* Spacer for sidebar width */}
      <div class="hidden sm:block sm:w-16 md:w-44 lg:w-56 xl:w-64 shrink-0"></div>

      {/* Mobile dock */}
      <div class="sm:hidden fixed left-0 right-0 bottom-0 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] z-10">
        <div class="bg-base-100/60 backdrop-blur-md rounded-xl p-2 shadow-lg max-w-3xl mx-auto flex items-center justify-around flex-nowrap overflow-x-auto gap-2">
          <For each={NAV_LINKS}>
            {(link) =>
              link.showInDock !== false && (
                <Tooltip
                  content={<span>{t(`nav.${link.key}`) ?? link.label}</span>}
                  placement="top"
                >
                  <A
                    href={link.href}
                    class="btn btn-ghost btn-circle"
                    activeClass="active"
                    end
                    aria-label={link.label}
                  >
                    <Icon class="icon_outline" name={link.icon} />
                    <Icon class="icon_filled" name={link.iconFilled} />
                  </A>
                </Tooltip>
              )
            }
          </For>
        </div>
      </div>

      {/* Main content */}
      {/* Add bottom padding on small screens so the fixed mobile dock doesn't cover the page content when scrolled to the bottom. */}
      <main class="flex-1 container mx-auto max-w-7xl pb-[calc(env(safe-area-inset-bottom)+3rem)] sm:pb-0">
        {props.children}
      </main>

      <RouteObserver />
    </div>
  );
};

export default Main;
