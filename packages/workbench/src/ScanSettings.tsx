/**
 * The scan preferences for a host's own settings page. They are written where
 * the workbench reads them when it comes back.
 */

import { createSignal } from "solid-js";
import { translator } from "./i18n";
import { IgnoreEditor, ScanOptions } from "./ScanOptions";
import { loadSettings, saveSettings, type Settings } from "./settings";

function stored() {
  const [settings, setSettings] = createSignal(loadSettings());
  const update = (patch: Partial<Settings>) => {
    // Re-read first: the other section saves its own keys.
    const next = { ...loadSettings(), ...patch };
    saveSettings(next);
    setSettings(next);
  };
  return { settings, update };
}

export function ScanSettings(props: { lang?: string; canFollowSymlinks: boolean }) {
  const { settings, update } = stored();
  return <ScanOptions settings={settings()} canFollowSymlinks={props.canFollowSymlinks} t={translator(props.lang ?? "en")} onChange={update} />;
}

export function IgnoreSettings(props: { lang?: string }) {
  const { settings, update } = stored();
  return <IgnoreEditor value={settings().ignorePatterns} t={translator(props.lang ?? "en")} onChange={(ignorePatterns) => update({ ignorePatterns })} />;
}
