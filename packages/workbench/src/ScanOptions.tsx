/** What a scan includes: the controls, shared by the filters popover and the desktop settings. */

import { Switch } from "@galaxy/ui";
import { For, Show, createSignal, createUniqueId } from "solid-js";
import type { Translator } from "./i18n";
import { DEFAULT_PATTERNS, MAX_DEPTH, type Settings } from "./settings";

export interface ScanOptionsProps {
  settings: Settings;
  canFollowSymlinks: boolean;
  t: Translator;
  onChange(patch: Partial<Settings>): void;
}

/** A level count with − and +, typed freely; empty means every level. */
function DepthStepper(props: { value: string; t: Translator; onChange(value: string): void }) {
  const id = createUniqueId();
  const level = () => (props.value === "all" ? 0 : Number(props.value));
  const set = (next: number) => props.onChange(next < 1 ? "all" : String(Math.min(MAX_DEPTH, next)));

  return (
    <div class="flex flex-col gap-1.5">
      <label for={id} class="text-sm font-medium">
        {props.t("depth")}
      </label>
      <div class="ft-stepper">
        <button type="button" class="ft-btn" onClick={() => set(level() - 1)} disabled={!level()} aria-label={props.t("depthLess")}>
          −
        </button>
        <input
          id={id}
          class="ft-input w-16 text-center"
          inputmode="numeric"
          autocomplete="off"
          placeholder={props.t("depthAll")}
          value={level() || ""}
          onChange={(event) => {
            set(Number(event.currentTarget.value.replace(/\D/g, "")));
            event.currentTarget.value = String(level() || "");
          }}
        />
        <button type="button" class="ft-btn" onClick={() => set(level() + 1)} disabled={level() >= MAX_DEPTH} aria-label={props.t("depthMore")}>
          +
        </button>
      </div>
      <p class="m-0 text-xs text-[var(--text-muted)]">{props.t("depthHint")}</p>
    </div>
  );
}

export function ScanOptions(props: ScanOptionsProps) {
  const t = props.t;
  return (
    <div class="flex flex-col gap-4">
      <DepthStepper value={props.settings.depth} t={t} onChange={(depth) => props.onChange({ depth })} />
      <div class="ft-toggles">
        <Switch size="sm" label={t("sizes")} checked={props.settings.sizes} onChange={(event) => props.onChange({ sizes: event.currentTarget.checked })} />
        <Switch size="sm" label={t("gitignore")} checked={props.settings.gitignore} onChange={(event) => props.onChange({ gitignore: event.currentTarget.checked })} />
        <Show when={props.canFollowSymlinks}>
          <Switch size="sm" label={t("symlinks")} checked={props.settings.symlinks} onChange={(event) => props.onChange({ symlinks: event.currentTarget.checked })} />
        </Show>
      </div>
    </div>
  );
}

const SUGGESTIONS = ["node_modules", ".git", "dist", "build", "target", "coverage", ".next", ".venv", "__pycache__", ".env", "*.log", ".DS_Store"];

const lines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);

/** The ignore list as removable tags, with a field to add and one-click suggestions. */
export function IgnoreEditor(props: { value: string; t: Translator; onChange(value: string): void }) {
  const id = createUniqueId();
  const [draft, setDraft] = createSignal("");
  const patterns = () => lines(props.value);
  const write = (next: string[]) => props.onChange(next.length ? next.join("\n") + "\n" : "");
  const add = (entries: string[]) => write([...new Set([...patterns(), ...entries])]);
  const submit = () => {
    const entries = draft().split(",").map((entry) => entry.trim()).filter(Boolean);
    if (entries.length) add(entries);
    setDraft("");
  };

  return (
    <div class="flex flex-col gap-2">
      <div class="flex items-baseline justify-between gap-2">
        <label for={id} class="text-sm font-medium">
          {props.t("patterns")}
        </label>
        <button type="button" class="cursor-pointer border-0 bg-transparent p-0 text-xs text-[var(--text-muted)] hover:underline" onClick={() => props.onChange(DEFAULT_PATTERNS)}>
          {props.t("resetPatterns")}
        </button>
      </div>

      <form
        class="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <input
          id={id}
          class="ft-input min-w-0 flex-1 font-mono"
          spellcheck={false}
          autocomplete="off"
          autocapitalize="off"
          placeholder={props.t("patternAdd")}
          value={draft()}
          onInput={(event) => setDraft(event.currentTarget.value)}
          // A pasted .gitignore has line breaks, which the field would swallow.
          onPaste={(event) => {
            const pasted = event.clipboardData?.getData("text") ?? "";
            if (!pasted.includes("\n")) return;
            event.preventDefault();
            add(lines(pasted).filter((line) => !line.startsWith("#")));
          }}
        />
        <button type="submit" class="ft-btn" disabled={!draft().trim()}>
          {props.t("add")}
        </button>
      </form>

      <ul class="ft-tags" aria-label={props.t("patterns")}>
        <For each={patterns()} fallback={<li class="text-xs text-[var(--text-muted)]">{props.t("patternsNone")}</li>}>
          {(pattern) => (
            <li class="ft-chip">
              <span class="truncate">{pattern}</span>
              <button type="button" onClick={() => write(patterns().filter((other) => other !== pattern))} aria-label={`${props.t("remove")} ${pattern}`}>
                ×
              </button>
            </li>
          )}
        </For>
      </ul>

      <Show when={SUGGESTIONS.some((entry) => !patterns().includes(entry))}>
        <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span class="flex-none text-xs text-[var(--text-muted)]">{props.t("suggestions")}</span>
          <For each={SUGGESTIONS.filter((entry) => !patterns().includes(entry))}>
            {(entry) => (
              <button type="button" class="ft-chip ft-chip-add flex-none whitespace-nowrap" onClick={() => add([entry])}>
                + {entry}
              </button>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
