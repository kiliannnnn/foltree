import { Select, Switch } from "@galaxy/ui";
import { For, Show } from "solid-js";
import type { Translator } from "./i18n";
import { DEPTH_CHOICES, type Settings } from "./settings";

export interface FiltersPanelProps {
  settings: Settings;
  canFollowSymlinks: boolean;
  t: Translator;
  hidden: string[];
  onShow(path: string): void;
  onChange(patch: Partial<Settings>): void;
  onPatterns(value: string): void;
  onResetPatterns(): void;
}

export function FiltersPanel(props: FiltersPanelProps) {
  const t = props.t;
  return (
    <div class="flex flex-col gap-4">
      <Select
        label={t("depth")}
        size="sm"
        value={props.settings.depth}
        options={DEPTH_CHOICES.map((value) => ({ value, label: value === "all" ? t("depthAll") : value }))}
        onChange={(event) => props.onChange({ depth: event.currentTarget.value })}
      />
      <Switch size="sm" label={t("sizes")} checked={props.settings.sizes} onChange={(event) => props.onChange({ sizes: event.currentTarget.checked })} />
      <Switch size="sm" label={t("gitignore")} checked={props.settings.gitignore} onChange={(event) => props.onChange({ gitignore: event.currentTarget.checked })} />
      <Show when={props.canFollowSymlinks}>
        <Switch size="sm" label={t("symlinks")} checked={props.settings.symlinks} onChange={(event) => props.onChange({ symlinks: event.currentTarget.checked })} />
      </Show>

      <Show when={props.hidden.length}>
        <div class="flex flex-col gap-1.5">
          <span class="text-sm font-medium">{t("hiddenTitle")}</span>
          <div class="flex max-h-24 flex-wrap gap-1.5 overflow-auto">
            <For each={props.hidden}>
              {(path) => (
                <button type="button" class="ft-btn !h-6 !px-2 font-mono !text-xs" onClick={() => props.onShow(path)} aria-label={`${t("show")} ${path}`}>
                  {path} ×
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-baseline justify-between gap-2">
          <label for="foltree-patterns" class="text-sm font-medium">
            {t("patterns")}
          </label>
          <button type="button" class="cursor-pointer border-0 bg-transparent p-0 text-xs text-[var(--text-muted)] hover:underline" onClick={props.onResetPatterns}>
            {t("resetPatterns")}
          </button>
        </div>
        <textarea
          id="foltree-patterns"
          class="h-36 resize-none rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-sunken)] px-2.5 py-2 font-mono text-[13px] leading-5 outline-none focus:border-[var(--accent)]"
          spellcheck={false}
          value={props.settings.ignorePatterns}
          onInput={(event) => props.onPatterns(event.currentTarget.value)}
        />
        <p class="m-0 text-xs text-[var(--text-muted)]">{t("patternsHint")}</p>
      </div>
    </div>
  );
}
