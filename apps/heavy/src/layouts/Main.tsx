import { Component, JSX, For } from "solid-js";
import { A } from "@solidjs/router";
import RouteObserver from "../lib/RouteObserver";
import { Icon, Footer, Theme, LanguageSwitcher, Tooltip } from "components";
import { NAV_LINKS } from "../lib/links";
import { t, currentLocale, setLocale } from "../i18n";

type Props = { children: JSX.Element };

export const Main: Component<Props> = (props) => {
  return (
  <div class="min-h-screen bg-base-200 flex">
    <aside class="hidden sm:flex sm:flex-col p-3 gap-4 transition-all duration-200 sm:w-16 md:w-44 lg:w-56 xl:w-64 bg-base-100/60 backdrop-blur-md shadow-slate-700/10 sm:sticky sm:top-0 sm:h-screen z-10">
      <div class="flex items-center gap-3 px-2">
        <Icon name="galaxy" class="w-8 h-8" />
        <div class="hidden md:block">
          <div class="font-bold text-lg">Galaxy</div>
        </div>
      </div>

      <nav class="flex-1 mt-4">
        <ul class="menu menu-vertical p-1 gap-1">
          <For each={NAV_LINKS}>{(link) => (
            <li>
              <Tooltip content={<span>{t(`nav.${link.key}`) ?? link.label}</span>} class="p-1" placement="right" >
                <A href={link.href} class="p-0" activeClass="active" end>
                  <Icon class="icon_outline" name={link.icon} />
                  <Icon class="icon_filled" name={link.iconFilled} />
                  <span class="hidden md:inline pl-1">{t(`nav.${link.key}`) ?? link.label}</span>
                </A>
              </Tooltip>
            </li>
          )}</For>
        </ul>
      </nav>

      <div class="mt-auto text-sm px-2 opacity-80">
        <div class="flex flex-col gap-2">
          <div class="flex items-center gap-3 flex-col md:flex-row">
            <Tooltip content={<span>{t('settings.language.title') ?? 'Language'}</span>} placement="top">
              <div class="px-0">
                <LanguageSwitcher
                  value={currentLocale}
                  onChange={(l) => setLocale(l as any)}
                  class="px-0"
                />
              </div>
            </Tooltip>

            <Tooltip content={<span>{t('settings.appearance.title') ?? 'Theme'}</span>} placement="top">
              <div>
                <Theme />
              </div>
            </Tooltip>
          </div>

          <div class="hidden md:block text-xs opacity-80">
            {t("version.prefix") ?? "v"}{(import.meta as any).env?.VITE_APP_VERSION ?? "dev"}
          </div>
        </div>
      </div>
    </aside>

    <div class="sm:hidden fixed bottom-4 left-4 right-4 bg-base-100/60 backdrop-blur-md rounded-xl p-2 z-40 shadow-lg">
      <div class="max-w-3xl mx-auto flex justify-around">
          <For each={NAV_LINKS}>{(link) => (
          link.showInDock !== false && (
            <Tooltip content={<span>{t(`nav.${link.key}`) ?? link.label}</span>} placement="top">
              <A href={link.href} class="btn btn-ghost btn-circle" activeClass="active" end aria-label={link.label}>
                <Icon class="icon_outline" name={link.icon} />
                <Icon class="icon_filled" name={link.iconFilled} />
              </A>
            </Tooltip>
          )
        )}</For>
      </div>
    </div>

    <div class="flex-1 flex flex-col">
      <main class="flex-1 container mx-auto px-4 py-6 max-w-7xl">
        {props.children}
      </main>

      <Footer center class="p-3">
        <div class="text-sm text-base-content/60">© {new Date().getFullYear()} Galaxy</div>
      </Footer>
    </div>

    <RouteObserver />
  </div>
  );
};

export default Main;
