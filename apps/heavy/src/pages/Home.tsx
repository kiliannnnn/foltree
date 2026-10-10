import { Component } from "solid-js";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Workbench } from "workbench";
import { currentLocale } from "../i18n";
import { desktopPlatform } from "../lib/platform";

export const Home: Component = () => {
  const setTitle = (name: string | null) => {
    getCurrentWindow()
      .setTitle(name ? `${name} — Foltree` : "Foltree")
      .catch(() => undefined);
  };

  return <Workbench platform={desktopPlatform} lang={currentLocale()} onTitle={setTitle} class="h-full" />;
};

export default Home;
