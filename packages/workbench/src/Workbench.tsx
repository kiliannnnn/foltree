import { Button, Icon, IconButton, Select, Spinner, Switch } from "@galaxy/ui";
import {
  FORMATS,
  IgnoreRules,
  ParseError,
  detectFormat,
  formatSize,
  parse,
  render,
  scan,
  summarize,
  type Format,
  type Node,
} from "core";
import { For, Show, createMemo, createSignal, onCleanup, onMount } from "solid-js";
import { BuildDialog, type BuildResult } from "./BuildDialog";
import { translator, type Translator } from "./i18n";
import type { OpenedFolder, Platform } from "./platform";
import { DEFAULT_PATTERNS, DEPTH_CHOICES, loadSettings, saveSettings, type Settings } from "./settings";

export interface WorkbenchProps {
  platform: Platform;
  lang?: string;
  /** Called with the scanned folder's name, e.g. to retitle the window. */
  onTitle?(title: string | null): void;
  class?: string;
}

interface Status {
  message: string;
  tone?: "error";
  /** Text to put back when the user presses Undo. */
  undo?: string;
}

const README_LANG: Partial<Record<Format, string>> = { json: "json", yaml: "yaml" };
const EXTENSIONS: Partial<Record<Format, [string, string]>> = {
  json: [".json", "application/json"],
  yaml: [".yaml", "application/yaml"],
  markdown: [".md", "text/markdown"],
};

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export function Workbench(props: WorkbenchProps) {
  // Follows `lang` live; messages already shown keep their language.
  const translate = createMemo(() => translator(props.lang ?? "en"));
  const t = ((key, params) => translate()(key, params)) as Translator;
  t.format = (format) => translate().format(format);
  t.counts = (folders, files) => translate().counts(folders, files);
  t.countsAnd = (folders, files) => translate().countsAnd(folders, files);
  const platform = props.platform;

  const [settings, setSettings] = createSignal<Settings>(loadSettings());
  const [text, setText] = createSignal("");
  const [tree, setTree] = createSignal<Node | null>(null);
  const [lastRendered, setLastRendered] = createSignal("");
  const [folder, setFolder] = createSignal<OpenedFolder | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [status, setStatus] = createSignal<Status>({ message: t("ready") });
  const [building, setBuilding] = createSignal<Node | null>(null);
  const [dropHover, setDropHover] = createSignal(false);
  const [optionsOpen, setOptionsOpen] = createSignal(false);
  const [info, setInfo] = createSignal("");

  let editor: HTMLTextAreaElement | undefined;
  let scanController: AbortController | null = null;
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const debounce = (key: string, delay: number, run: () => void) => {
    clearTimeout(timers.get(key));
    timers.set(key, setTimeout(run, delay));
  };
  onCleanup(() => {
    timers.forEach(clearTimeout);
    scanController?.abort();
  });

  const update = (patch: Partial<Settings>) => {
    const next = { ...settings(), ...patch };
    setSettings(next);
    saveSettings(next);
  };

  /** True while the editor still shows the last scan, unedited. */
  const pristine = () => tree() !== null && text().trim() === lastRendered().trim();

  const showTree = (node: Node) => {
    const rendered = render(node, settings().format, settings().sizes);
    setLastRendered(rendered);
    setText(rendered);
  };

  /** Replace the editor text, remembering what was there for Undo. */
  const replaceText = (next: string, message: string) => {
    const previous = text();
    setText(next);
    setStatus({ message, undo: previous || undefined });
  };

  const refreshInfo = () => {
    if (pristine() || !text().trim()) return setInfo("");
    try {
      const summary = summarize(text());
      if (!summary) return setInfo("");
      setInfo(t("readsAs", { format: t.format(summary.format), counts: t.counts(summary.folders, summary.files) }));
    } catch (error) {
      if (error instanceof ParseError) setInfo(t("notYet"));
      else throw error;
    }
  };

  // ------------------------------------------------------------------
  // Scanning
  // ------------------------------------------------------------------

  const startScan = async () => {
    const current = folder();
    if (!current) return;
    scanController?.abort();
    const controller = new AbortController();
    scanController = controller;
    const s = settings();
    const previous = text();

    setBusy(true);
    setStatus({ message: t("scanning", { label: current.label }) });
    const started = performance.now();
    try {
      const result = await scan(current.source, {
        rules: new IgnoreRules(s.ignorePatterns.split("\n")),
        maxDepth: s.depth === "all" ? null : Number(s.depth),
        sizes: s.sizes,
        gitignore: s.gitignore,
        followSymlinks: platform.canFollowSymlinks && s.symlinks,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setTree(result);
      showTree(result);
      setInfo("");
      props.onTitle?.(result.name);
      const seconds = ((performance.now() - started) / 1000).toFixed(2);
      setStatus({
        message: t("scanned", {
          label: current.label,
          counts: t.counts(result.dirCount, result.fileCount),
          size: s.sizes ? `, ${formatSize(result.totalSize)}` : "",
          seconds,
        }),
        undo: previous && previous !== text() ? previous : undefined,
      });
    } catch (error) {
      if (controller.signal.aborted) return;
      setStatus({ message: t("scanFailed", { label: current.label, error: errorText(error) }), tone: "error" });
    } finally {
      if (scanController === controller) {
        scanController = null;
        setBusy(false);
      }
    }
  };

  const openFolder = (opened: OpenedFolder) => {
    setFolder(opened);
    if (opened.key) update({ lastFolderKey: opened.key, lastFolderLabel: opened.label });
    void startScan();
  };

  const chooseFolder = async () => {
    try {
      const opened = await platform.chooseFolder();
      if (opened) openFolder(opened);
    } catch (error) {
      setStatus({ message: t("scanFailed", { label: "", error: errorText(error) }), tone: "error" });
    }
  };

  const rescan = async () => {
    if (folder()) return startScan();
    const s = settings();
    if (s.lastFolderKey && platform.reopenFolder) {
      const opened = await platform.reopenFolder(s.lastFolderKey).catch(() => null);
      if (opened) return openFolder(opened);
    }
  };

  /** Re-scan with new options, unless that would discard edits. */
  const optionsChanged = () => {
    if (!folder() || !tree()) return;
    if (pristine()) debounce("rescan", 150, () => void startScan());
    else setStatus({ message: t("optionsChanged") });
  };

  // ------------------------------------------------------------------
  // Editor actions
  // ------------------------------------------------------------------

  /**
   * Re-render in the new format. An untouched scan is re-rendered from the
   * scanned tree, so sizes and `...` markers survive; anything else is
   * re-parsed, so edits survive and the editor doubles as a converter.
   */
  const changeFormat = (format: Format) => {
    update({ format });
    const current = tree();
    if (!text().trim()) return;
    if (current && pristine()) return showTree(current);
    try {
      setText(render(parse(text()), format, settings().sizes));
      refreshInfo();
    } catch (error) {
      setStatus({ message: t("notConverted", { error: errorText(error) }), tone: "error" });
    }
  };

  const copy = async (value: string, key: "copied" | "copiedBlock" | "copiedList") => {
    if (!value.trim()) return setStatus({ message: t("nothingToCopy") });
    try {
      await platform.copyText(value);
      setStatus({ message: t(key, { lines: value.split("\n").length }) });
    } catch (error) {
      setStatus({ message: t("copyFailed", { error: errorText(error) }), tone: "error" });
    }
  };

  const copyForReadme = () => {
    const value = text().trim();
    if (!value) return copy(value, "copied");
    let format: Format = settings().format;
    try {
      format = detectFormat(value);
    } catch {
      // keep the selected format
    }
    if (format === "markdown") return copy(value, "copiedList"); // already renders as a list
    return copy(`\`\`\`${README_LANG[format] ?? "text"}\n${value}\n\`\`\``, "copiedBlock");
  };

  const save = async () => {
    const value = text().trim();
    if (!value) return setStatus({ message: t("nothingToSave") });
    const [extension, mime] = EXTENSIONS[settings().format] ?? [".txt", "text/plain"];
    const name = `${tree()?.name || "structure"}${extension}`;
    try {
      const where = await platform.saveFile(name, value + "\n", mime);
      if (where) setStatus({ message: t("saved", { where }) });
    } catch (error) {
      setStatus({ message: t("saveFailed", { error: errorText(error) }), tone: "error" });
    }
  };

  const clear = () => {
    if (!text()) return;
    replaceText("", t("cleared"));
    setTree(null);
    setInfo("");
    props.onTitle?.(null);
  };

  const undo = () => {
    const previous = status().undo;
    if (previous === undefined) return;
    setText(previous);
    setStatus({ message: "" });
    refreshInfo();
  };

  const create = () => {
    if (busy()) return;
    if (!text().trim()) return setStatus({ message: t("nothingToCreate") });
    try {
      setBuilding(parse(text()));
    } catch (error) {
      setStatus({ message: t("cannotRead", { error: errorText(error) }), tone: "error" });
    }
  };

  const built = (result: BuildResult) => {
    setBuilding(null);
    update({
      writeReadme: result.writeReadme,
      openAfterBuild: result.openAfterBuild,
      ...(result.destinationKey ? { lastDestinationKey: result.destinationKey } : {}),
    });
    setStatus({ message: result.message });
  };

  // ------------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------------

  onMount(() => {
    const s = settings();
    if (s.lastFolderKey && platform.reopenFolder) {
      setStatus({ message: t("lastFolder", { label: s.lastFolderLabel || s.lastFolderKey }) });
    }

    const onKey = (event: KeyboardEvent) => {
      if (building()) return;
      const mod = isMac() ? event.metaKey : event.ctrlKey;
      const key = event.key.toLowerCase();
      let handled = true;
      if (mod && !event.shiftKey && key === "o") void chooseFolder();
      else if (mod && !event.shiftKey && key === "s") void save();
      else if (mod && event.shiftKey && key === "c") void copy(text(), "copied");
      else if (mod && key === "enter") create();
      // F5 and Ctrl+R reload a web page, so rescanning owns them on desktop only.
      else if (platform.kind === "desktop" && (key === "f5" || (mod && key === "r"))) void rescan();
      else handled = false;
      if (handled) event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    onCleanup(() => window.removeEventListener("keydown", onKey));

    if (platform.watchFolderDrops) {
      onCleanup(platform.watchFolderDrops(openFolder, setDropHover));
    }
  });

  const canRescan = createMemo(() => Boolean(folder() || (settings().lastFolderKey && platform.reopenFolder)));
  const mod = () => (isMac() ? "⌘" : "Ctrl+");

  const options = () => (
    <div class="flex flex-col gap-4">
      <Select
        label={t("depth")}
        size="sm"
        value={settings().depth}
        options={DEPTH_CHOICES.map((value) => ({ value, label: value === "all" ? t("depthAll") : value }))}
        onChange={(event) => {
          update({ depth: event.currentTarget.value });
          optionsChanged();
        }}
      />
      <Switch
        size="sm"
        label={t("sizes")}
        checked={settings().sizes}
        onChange={(event) => {
          update({ sizes: event.currentTarget.checked });
          optionsChanged();
        }}
      />
      <Switch
        size="sm"
        label={t("gitignore")}
        checked={settings().gitignore}
        onChange={(event) => {
          update({ gitignore: event.currentTarget.checked });
          optionsChanged();
        }}
      />
      <Show when={platform.canFollowSymlinks}>
        <Switch
          size="sm"
          label={t("symlinks")}
          checked={settings().symlinks}
          onChange={(event) => {
            update({ symlinks: event.currentTarget.checked });
            optionsChanged();
          }}
        />
      </Show>
      <div class="flex min-h-0 flex-1 flex-col gap-1.5">
        <div class="flex items-baseline justify-between gap-2">
          <label for="foltree-patterns" class="text-sm font-medium">
            {t("patterns")}
          </label>
          <button
            type="button"
            class="text-xs text-[var(--text-muted)] underline-offset-2 hover:text-[var(--text)] hover:underline"
            onClick={() => {
              update({ ignorePatterns: DEFAULT_PATTERNS });
              setStatus({ message: t("patternsReset") });
              optionsChanged();
            }}
          >
            {t("resetPatterns")}
          </button>
        </div>
        <textarea
          id="foltree-patterns"
          class="min-h-40 flex-1 resize-none rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-2 font-mono text-[13px] leading-5 outline-none focus:border-[var(--accent)]"
          spellcheck={false}
          value={settings().ignorePatterns}
          onInput={(event) => {
            update({ ignorePatterns: event.currentTarget.value });
            debounce("patterns", 600, optionsChanged);
          }}
        />
        <p class="text-xs text-[var(--text-muted)]">{t("patternsHint")}</p>
      </div>
      <p class="text-xs text-[var(--text-muted)]">{t("optionsNote")}</p>
    </div>
  );

  return (
    <div class={`relative flex h-full min-h-0 flex-col bg-[var(--bg)] text-[var(--text)] ${props.class ?? ""}`}>
      {/* Toolbar */}
      <div class="flex flex-wrap items-center gap-2 border-b border-[var(--border)] px-3 py-2">
        <Button size="sm" onClick={chooseFolder} iconLeft={<Icon name="folder_open" size="w-4 h-4" />} title={`${mod()}O`}>
          {t("open")}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={rescan}
          disabled={!canRescan() || busy()}
          iconLeft={<Icon name="refresh" size="w-4 h-4" />}
          title={platform.kind === "desktop" ? "F5" : undefined}
        >
          {t("rescan")}
        </Button>
        <div class="ml-auto flex items-center gap-2">
          <label for="foltree-format" class="text-sm text-[var(--text-muted)]">
            {t("format")}
          </label>
          <select
            id="foltree-format"
            class="h-[var(--control-height-sm)] rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-2 text-sm"
            value={settings().format}
            onChange={(event) => changeFormat(event.currentTarget.value as Format)}
          >
            <For each={[...FORMATS]}>{(format) => <option value={format}>{t.format(format)}</option>}</For>
          </select>
          {/* A wrapper carries md:hidden: IconButton sets its display inline. */}
          <span class="md:hidden">
            <IconButton
              size="sm"
              label={t("options")}
              variant={optionsOpen() ? "subtle" : "ghost"}
              onClick={() => setOptionsOpen((value) => !value)}
            >
              <Icon name="sliders" size="w-4 h-4" />
            </IconButton>
          </span>
        </div>
      </div>

      <div class="relative flex min-h-0 flex-1">
        {/* Options: a sidebar on wide screens, a panel toggled from the toolbar on small ones */}
        <aside
          class={`${optionsOpen() ? "flex" : "hidden"} absolute inset-x-0 top-0 z-20 max-h-[70%] overflow-y-auto border-b border-[var(--border)] bg-[var(--surface)] p-4 shadow-lg md:static md:flex md:max-h-none md:w-64 md:shrink-0 md:flex-col md:border-b-0 md:border-r md:shadow-none`}
        >
          <h2 class="mb-3 hidden text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] md:block">{t("options")}</h2>
          {options()}
        </aside>

        {/* Editor */}
        <div class="flex min-w-0 flex-1 flex-col">
          <textarea
            ref={editor}
            aria-label={t("editorLabel")}
            class="min-h-0 flex-1 resize-none whitespace-pre bg-[var(--surface)] p-4 font-mono text-[13px] leading-5 outline-none placeholder:text-[var(--text-subtle,var(--text-muted))]"
            wrap="off"
            spellcheck={false}
            autocapitalize="off"
            autocomplete="off"
            placeholder={t("placeholder")}
            value={text()}
            onInput={(event) => {
              setText(event.currentTarget.value);
              debounce("info", 300, refreshInfo);
            }}
          />
          <div class="flex flex-wrap items-center gap-2 border-t border-[var(--border)] px-3 py-2">
            <Button size="sm" variant="secondary" onClick={() => copy(text(), "copied")} iconLeft={<Icon name="copy" size="w-4 h-4" />} title={`${mod()}Shift+C`}>
              {t("copy")}
            </Button>
            <Button size="sm" variant="secondary" onClick={copyForReadme} iconLeft={<Icon name="code" size="w-4 h-4" />}>
              {t("copyReadme")}
            </Button>
            <Button size="sm" variant="secondary" onClick={save} iconLeft={<Icon name="save" size="w-4 h-4" />} title={`${mod()}S`}>
              {t("save")}
            </Button>
            <Button size="sm" variant="ghost" onClick={clear} iconLeft={<Icon name="trash" size="w-4 h-4" />}>
              {t("clear")}
            </Button>
            <Button
              class="ml-auto"
              size="sm"
              onClick={create}
              disabled={busy()}
              iconLeft={<Icon name="folder_plus" size="w-4 h-4" />}
              title={`${mod()}Enter`}
            >
              {t("create")}
            </Button>
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div class="flex min-h-8 items-center gap-3 border-t border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-1 text-xs" role="status">
        <Show when={busy()}>
          <Spinner size="sm" />
        </Show>
        <span class={`min-w-0 truncate ${status().tone === "error" ? "text-[var(--danger)]" : "text-[var(--text-muted)]"}`}>
          {status().message}
        </span>
        <Show when={status().undo !== undefined}>
          <button type="button" class="shrink-0 font-medium text-[var(--accent)] hover:underline" onClick={undo}>
            {t("undo")}
          </button>
        </Show>
        <span class="ml-auto shrink-0 text-[var(--text-muted)]">{info()}</span>
      </div>

      <Show when={dropHover()}>
        <div class="pointer-events-none absolute inset-2 z-30 flex items-center justify-center rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-lg font-medium text-[var(--accent)]">
          {t("drop")}
        </div>
      </Show>

      <Show when={building()}>
        {(node) => (
          <BuildDialog
            tree={node()}
            platform={platform}
            settings={settings()}
            t={t}
            onDone={built}
            onCancel={() => {
              setBuilding(null);
              editor?.focus();
            }}
          />
        )}
      </Show>
    </div>
  );
}
