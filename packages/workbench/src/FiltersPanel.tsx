import { For, Show } from "solid-js";
import { IgnoreEditor, ScanOptions, type ScanOptionsProps } from "./ScanOptions";

export interface FiltersPanelProps extends ScanOptionsProps {
  hidden: string[];
  onShow(path: string): void;
  onPatterns(value: string): void;
}

export function FiltersPanel(props: FiltersPanelProps) {
  const t = props.t;
  return (
    <div class="flex flex-col gap-4">
      <ScanOptions settings={props.settings} canFollowSymlinks={props.canFollowSymlinks} t={t} onChange={props.onChange} />

      <Show when={props.hidden.length}>
        <div class="flex flex-col gap-1.5">
          <span class="text-sm font-medium">{t("hiddenTitle")}</span>
          <div class="flex max-h-24 flex-wrap gap-1.5 overflow-auto">
            <For each={props.hidden}>
              {(path) => (
                <button type="button" class="ft-chip" onClick={() => props.onShow(path)} aria-label={`${t("show")} ${path}`}>
                  {path} ×
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <IgnoreEditor value={props.settings.ignorePatterns} t={t} onChange={props.onPatterns} />
    </div>
  );
}
