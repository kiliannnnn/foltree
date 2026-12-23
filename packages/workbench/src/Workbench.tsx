import { Checkbox, CommandPalette, Icon, Spinner, type Command } from "@galaxy/ui";
import {
  FORMATS,
  IgnoreRules,
  ParseError,
  detectFormat,
  formatSize,
  parse,
  prune,
  render,
  scan,
  summarize,
  type Format,
  type Node,
} from "core";
import { For, Show, createEffect, createMemo, createSignal, on, onCleanup, onMount, type JSX } from "solid-js";
import { createBuilder } from "./builder";
import { FiltersPanel } from "./FiltersPanel";
import { FolderTree } from "./FolderTree";
import { translator, type Translator } from "./i18n";
import type { OpenedFolder, Platform } from "./platform";
import { loadSettings, saveSettings, type Direction, type Settings } from "./settings";
import { StructureEditor } from "./StructureEditor";

export interface WorkbenchProps {
  platform: Platform;
  lang?: string;
  /** Called with the scanned folder's name, e.g. to retitle the window. */
  onTitle?(title: string | null): void;
  class?: string;
  /** Shown at the left of the top bar, e.g. the app's logo. */
  brand?: JSX.Element;
  /** Shown at the right of the top bar. */
  actions?: JSX.Element;
  /** For a host with its own settings page: replaces the filters popover. */
  onOpenFilters?(): void;
  /** The host's own entries for the command menu. */
  commands?: Command[];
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
/** Trees larger than this start with their deeper folders closed. */
const OPEN_LIMIT = 250;

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** What survives leaving the editor for another page and coming back. */
interface Session {
  text: string;
  tree: Node | null;
  lastRendered: string;
  folder: OpenedFolder | null;
  hidden: ReadonlySet<string>;
  toggled: ReadonlySet<string>;
  /** The scan options the tree was read with. */
  scannedWith: string;
}
const sessions = new WeakMap<Platform, Session>();
const scanOptions = (s: Settings) => JSON.stringify([s.depth, s.sizes, s.gitignore, s.symlinks, s.ignorePatterns]);

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export function Workbench(props: WorkbenchProps) {
  // Follows `lang` live; messages already shown keep their language.
  const translate = createMemo(() => translator(props.lang ?? "en"));
  const t = ((key, params) => translate()(key, params)) as Translator;
  t.format = (format) => translate().format(format);
  t.short = (format) => translate().short(format);
  t.counts = (folders, files) => translate().counts(folders, files);
  t.countsAnd = (folders, files) => translate().countsAnd(folders, files);
  const platform = props.platform;

  const [settings, setSettings] = createSignal<Settings>(loadSettings());
  const kept = sessions.get(platform);
  const [text, setText] = createSignal(kept?.text ?? "");
  const [tree, setTree] = createSignal<Node | null>(kept?.tree ?? null);
  const [lastRendered, setLastRendered] = createSignal(kept?.lastRendered ?? "");
  const [folder, setFolder] = createSignal<OpenedFolder | null>(kept?.folder ?? null);
  const [hidden, setHidden] = createSignal<ReadonlySet<string>>(kept?.hidden ?? new Set());
  const [toggled, setToggled] = createSignal<ReadonlySet<string>>(kept?.toggled ?? new Set());
  let scannedWith = kept?.scannedWith ?? "";
  const [busy, setBusy] = createSignal(false);
  const [status, setStatus] = createSignal<Status>({ message: "" });
  const [dropHover, setDropHover] = createSignal(false);
  const [filtersOpen, setFiltersOpen] = createSignal(false);
  const [paletteOpen, setPaletteOpen] = createSignal(false);
  const [preview, setPreview] = createSignal<Node | null>(null);
  const [info, setInfo] = createSignal("");
  /** Briefly true when the preview should play its entrance. */
  const [born, setBorn] = createSignal(false);

  let editor: HTMLTextAreaElement | undefined;
  let filtersArea: HTMLDivElement | undefined;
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
  const report = (message: string, error?: boolean) => setStatus({ message, tone: error ? "error" : undefined });

  const making = () => settings().direction === "make";

  createEffect(
    on([status, busy], ([current, working]) => {
      clearTimeout(timers.get("toast"));
      if (!current.message || current.tone === "error" || working) return;
      debounce("toast", current.undo === undefined ? 4000 : 8000, () => setStatus({ message: "" }));
    }),
  );

  /** The scanned tree without what was hidden from it. */
  const visible = createMemo(() => {
    const node = tree();
    return node ? prune(node, hidden()) : null;
  });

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

  // ------------------------------------------------------------------
  // Reading the text: the line under it, and the folders it would make
  // ------------------------------------------------------------------

  const read = () => {
    if (!text().trim()) {
      setPreview(null);
      return setInfo("");
    }
    try {
      const summary = summarize(text());
      setPreview(summary?.tree ?? null);
      setInfo(summary && !pristine() ? t("readsAs", { format: t.format(summary.format), counts: t.counts(summary.folders, summary.files) }) : "");
    } catch (error) {
      if (!(error instanceof ParseError)) throw error;
      setPreview(null);
      setInfo(t("notYet"));
    }
  };
  createEffect(on(text, () => debounce("read", 180, read)));

  const celebrate = () => {
    setBorn(true);
    debounce("born", 800, () => setBorn(false));
  };

  const builder = createBuilder({ platform, t, text, preview, settings, update, report });

  const setDirection = (direction: Direction) => {
    if (settings().direction === direction) return;
    update({ direction });
    setFiltersOpen(false);
    if (direction === "make") {
      read();
      celebrate();
      void builder.reopen();
    }
  };
  const swap = () => setDirection(making() ? "scan" : "make");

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
      scannedWith = scanOptions(s);
      showTree(prune(result, hidden()));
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
      report(t("scanFailed", { label: current.label, error: errorText(error) }), true);
    } finally {
      if (scanController === controller) {
        scanController = null;
        setBusy(false);
      }
    }
  };

  const openFolder = (opened: OpenedFolder) => {
    if (opened.key === undefined || opened.key !== folder()?.key) {
      setHidden(new Set<string>());
      setToggled(new Set<string>());
      setTree(null);
    }
    setFolder(opened);
    setDirection("scan");
    if (opened.key) update({ lastFolderKey: opened.key, lastFolderLabel: opened.label });
    void startScan();
  };

  const chooseFolder = async () => {
    try {
      const opened = await platform.chooseFolder();
      if (opened) openFolder(opened);
    } catch (error) {
      report(t("scanFailed", { label: "", error: errorText(error) }), true);
    }
  };

  const reopenable = () => Boolean(settings().lastFolderKey && platform.reopenFolder);
  const canRescan = () => Boolean(folder() || reopenable());

  const rescan = async () => {
    if (folder()) return startScan();
    if (reopenable()) {
      const opened = await platform.reopenFolder!(settings().lastFolderKey).catch(() => null);
      if (opened) return openFolder(opened);
    }
  };

  const closeFolder = () => {
    scanController?.abort();
    scanController = null;
    setBusy(false);
    if (pristine()) replaceText("", t("cleared"));
    setFolder(null);
    setTree(null);
    setHidden(new Set<string>());
    setToggled(new Set<string>());
    props.onTitle?.(null);
  };

  /** Re-scan with new options, unless that would discard edits. */
  const optionsChanged = () => {
    if (!folder() || !tree()) return;
    if (pristine()) debounce("rescan", 150, () => void startScan());
    else setStatus({ message: t("optionsChanged") });
  };

  const toggleHidden = (path: string) => {
    const wasPristine = pristine();
    const next = new Set(hidden());
    if (!next.delete(path)) next.add(path);
    setHidden(next);
    if (wasPristine) showTree(visible()!);
    else setStatus({ message: t("optionsChanged") });
  };

  const toggleOpen = (path: string) => {
    const next = new Set(toggled());
    if (!next.delete(path)) next.add(path);
    setToggled(next);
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
    const untouched = pristine();
    update({ format });
    if (!text().trim()) return;
    if (untouched) return showTree(visible()!);
    try {
      setText(render(parse(text()), format, settings().sizes));
    } catch (error) {
      report(t("notConverted", { error: errorText(error) }), true);
    }
  };

  const typed = (value: string) => {
    // Text arriving in an empty app with no folder open is something to create.
    const starting = !text() && value && !folder();
    setText(value);
    if (starting) setDirection("make");
  };

  const copy = async (value: string, key: "copied" | "copiedBlock" | "copiedList") => {
    if (!value.trim()) return setStatus({ message: t("nothingToCopy") });
    try {
      await platform.copyText(value);
      setStatus({ message: t(key, { lines: value.split("\n").length }) });
      setCopied(key);
      debounce("copied", 1500, () => setCopied(""));
    } catch (error) {
      report(t("copyFailed", { error: errorText(error) }), true);
    }
  };
  const [copied, setCopied] = createSignal("");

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

  const paste = async () => {
    try {
      const value = await navigator.clipboard.readText();
      if (!value) return;
      replaceText(value, "");
      setDirection("make");
      celebrate();
    } catch {
      report(t("pasteFailed", { keys: `${mod()}V` }), true);
      editor?.focus();
    }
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
      report(t("saveFailed", { error: errorText(error) }), true);
    }
  };

  const clear = () => {
    if (!text()) return;
    replaceText("", t("cleared"));
    setTree(null);
    setFolder(null);
    props.onTitle?.(null);
  };

  const undo = () => {
    const previous = status().undo;
    if (previous === undefined) return;
    setText(previous);
    setStatus({ message: "" });
  };

  /** ⌘Enter: go to the folders side first, then create. */
  const create = () => {
    if (busy()) return;
    if (!text().trim()) return setStatus({ message: t("nothingToCreate") });
    if (!making()) return setDirection("make");
    void builder.create();
  };

  // ------------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------------

  const mod = () => (isMac() ? "⌘" : "Ctrl+");

  onMount(() => {
    if (making()) void builder.reopen();
    // Back from the settings page: apply what changed there.
    if (folder() && !tree()) void startScan();
    else if (tree() && scannedWith !== scanOptions(settings())) optionsChanged();
    onCleanup(() =>
      sessions.set(platform, {
        text: text(),
        tree: tree(),
        lastRendered: lastRendered(),
        folder: folder(),
        hidden: hidden(),
        toggled: toggled(),
        scannedWith,
      }),
    );

    const onKey = (event: KeyboardEvent) => {
      // The command menu handles its own keys.
      if (event.defaultPrevented) return;
      const withMod = isMac() ? event.metaKey : event.ctrlKey;
      const key = event.key.toLowerCase();
      let handled = true;
      if (withMod && !event.shiftKey && key === "k") setPaletteOpen((open) => !open);
      else if (paletteOpen()) handled = false;
      else if (key === "escape" && filtersOpen()) setFiltersOpen(false);
      else if (withMod && !event.shiftKey && key === "o") void chooseFolder();
      else if (withMod && !event.shiftKey && key === "s") void save();
      else if (withMod && !event.shiftKey && key === "e") swap();
      else if (withMod && event.shiftKey && key === "c") void copy(text(), "copied");
      else if (withMod && key === "enter") create();
      // F5 and Ctrl+R reload a web page, so rescanning owns them on desktop only.
      else if (platform.kind === "desktop" && (key === "f5" || (withMod && key === "r"))) void rescan();
      else handled = false;
      if (handled) event.preventDefault();
    };
    const onPointer = (event: PointerEvent) => {
      if (filtersOpen() && !filtersArea?.contains(event.target as globalThis.Node)) setFiltersOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    onCleanup(() => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    });

    if (platform.watchFolderDrops) {
      onCleanup(platform.watchFolderDrops(openFolder, setDropHover));
    }
  });

  const commands = createMemo<Command[]>(() => {
    const action = (id: string, label: string, onSelect: () => void, shortcut?: string): Command => ({
      id,
      label,
      group: t("commandsActions"),
      shortcut,
      // The palette closes first; let it finish before focus moves elsewhere.
      onSelect: () => queueMicrotask(onSelect),
    });
    return [
      action("open", t("open"), () => void chooseFolder(), `${mod()}O`),
      ...(canRescan() ? [action("rescan", t("rescan"), () => void rescan(), platform.kind === "desktop" ? "F5" : undefined)] : []),
      action("swap", `${t("swap")}: ${making() ? t("dirScan") : t("dirMake")}`, swap, `${mod()}E`),
      action("copy", t("copy"), () => void copy(text(), "copied"), `${mod()}⇧C`),
      action("readme", t("copyReadme"), () => void copyForReadme()),
      action("save", t("save"), () => void save(), `${mod()}S`),
      action("paste", t("paste"), () => void paste()),
      action("clear", t("clear"), clear),
      action("create", t("create"), create, `${mod()}↵`),
      action("filters", t("filters"), () => (props.onOpenFilters ? props.onOpenFilters() : setFiltersOpen(true))),
      ...FORMATS.map((format) => ({
        id: `format-${format}`,
        label: t.format(format),
        keywords: [format],
        group: t("format"),
        onSelect: () => changeFormat(format),
      })),
      ...(props.commands ?? []),
    ];
  });

  // ------------------------------------------------------------------
  // Views
  // ------------------------------------------------------------------

  const counts = () => {
    const node = making() ? preview() : visible();
    if (!node) return "";
    return t.counts(node.dirCount + (making() && node.name ? 1 : 0), node.fileCount);
  };

  const treeLabels = () => ({ hide: t("hide"), show: t("show"), more: (count: number) => t("more", { count }) });

  const dropZone = () => (
    <div class="ft-fade m-3 flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-hidden rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--border-strong)] p-4 text-center">
      <svg class="ft-float flex-none" width="88" height="76" viewBox="0 0 120 104" aria-hidden="true">
        <path d="M10 20q0-10 10-10h26l12 12h42q10 0 10 10v52q0 10-10 10H20q-10 0-10-10z" fill="var(--surface-hover)" />
        <path d="M42 38h38v11H56v8h19v11H56v14H42z" fill="var(--ft-folder)" />
      </svg>
      <p class="m-0 text-lg font-semibold">{t("dropHere")}</p>
      <button type="button" class="ft-btn ft-btn-primary !h-10 !px-4" onClick={chooseFolder} title={`${mod()}O`}>
        {t("open")}
      </button>
      <Show when={reopenable()}>
        <button type="button" class="ft-btn ft-btn-quiet max-w-full" onClick={rescan}>
          <span class="truncate">{t("reopen", { label: settings().lastFolderLabel || settings().lastFolderKey })}</span>
        </button>
      </Show>
    </div>
  );

  const createFooter = () => (
    <div class="ft-rise flex flex-none flex-col gap-2.5 border-t border-[var(--border-subtle)] p-3">
      <Show when={builder.canWrite} fallback={<p class="m-0 text-xs text-[var(--text-muted)]">{t("dialogNoWrite")}</p>}>
        <Show when={builder.destination()} fallback={<p class="m-0 text-xs text-[var(--text-muted)]">{t("dialogNoDestination")}</p>}>
        <div class="flex items-center gap-2">
          <span class="flex-none text-[13px] text-[var(--text-muted)]">{t("dialogIn")}</span>
          <span class="min-w-0 flex-1 truncate rounded-[var(--radius-md)] bg-[var(--surface-sunken)] px-3 py-2 font-mono text-xs" title={builder.destination()?.label}>
            {builder.destination()?.label ?? "—"}
          </span>
          <button type="button" class="ft-btn" onClick={builder.choose} disabled={builder.busy()}>
            {t("dialogChoose")}
          </button>
        </div>
        <p class="m-0 text-xs text-[var(--text-muted)]">{builder.notes()}</p>
        </Show>
      </Show>
      <Checkbox label={t("dialogReadme")} checked={settings().writeReadme} onChange={(event) => update({ writeReadme: event.currentTarget.checked })} />
      <Show when={platform.kind === "desktop"}>
        <Checkbox label={t("dialogOpen")} checked={settings().openAfterBuild} onChange={(event) => update({ openAfterBuild: event.currentTarget.checked })} />
      </Show>
      <div class="flex flex-wrap justify-end gap-2">
        <Show when={platform.kind === "web"}>
          <button type="button" class="ft-btn !h-11" classList={{ "ft-btn-primary": !builder.canWrite }} onClick={builder.downloadZip} disabled={builder.busy() || !preview()}>
            {t("dialogZip")}
          </button>
        </Show>
        <Show when={builder.canWrite}>
          <Show
            when={builder.done()}
            fallback={
              <button
                type="button"
                class="ft-btn ft-btn-primary relative !h-11 min-w-44 flex-1 overflow-hidden"
                onClick={create}
                disabled={builder.busy() || !preview()}
                title={`${mod()}↵`}
              >
                {builder.destination() ? t("createNow") : t("dialogChoose")}
                <Show when={builder.busy()}>
                  <span class="ft-progress" aria-hidden="true" />
                </Show>
              </button>
            }
          >
            {(done) => (
              <button type="button" class="ft-btn ft-btn-primary ft-rise !h-11 min-w-44 flex-1" onClick={() => done().reveal?.()}>
                ✓ {done().reveal ? t("showCreated") : t("createdShort")}
              </button>
            )}
          </Show>
        </Show>
      </div>
    </div>
  );

  return (
    <div class={`ft-root relative flex h-full min-h-0 flex-col bg-[var(--bg)] text-[var(--text)] ${props.class ?? ""}`}>
      {/* Top bar */}
      <div class="relative z-20 flex flex-none items-center gap-2 px-3 py-2.5">
        <div class="flex min-w-0 flex-1 items-center gap-2">{props.brand}</div>
        <span class="hidden flex-none rounded-full bg-[var(--surface)] px-3.5 py-1.5 text-[13px] font-semibold sm:block" role="status">
          <Show when={settings().direction} keyed>
            <span class="ft-rise inline-block">{making() ? t("dirMake") : t("dirScan")}</span>
          </Show>
        </span>
        <div class="flex flex-1 items-center justify-end gap-2">
          <button type="button" class="ft-btn !bg-[var(--surface)]" onClick={() => setPaletteOpen(true)} aria-label={t("commands")} title={t("commands")}>
            <kbd class="font-mono text-xs">{mod()}K</kbd>
          </button>
          <Show when={!props.onOpenFilters}>
          <div class="relative" ref={filtersArea}>
            <button type="button" class="ft-btn !bg-[var(--surface)]" aria-expanded={filtersOpen()} onClick={() => setFiltersOpen((open) => !open)}>
              <Icon name="sliders" size="w-4 h-4" />
              <span class="hidden md:inline">{t("filters")}</span>
              <Show when={hidden().size}>
                <span class="ft-rise rounded-full bg-[var(--ft-lime)] px-1.5 text-[11px] font-bold text-[var(--ft-on-lime)]">{hidden().size}</span>
              </Show>
            </button>
            <Show when={filtersOpen()}>
              <div class="ft-pop absolute right-0 top-full mt-2 max-h-[min(75vh,640px)] w-80 overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-raised)] p-4 shadow-2xl">
                <FiltersPanel
                  settings={settings()}
                  canFollowSymlinks={platform.canFollowSymlinks}
                  t={t}
                  hidden={[...hidden()]}
                  onShow={toggleHidden}
                  onChange={(patch) => {
                    update(patch);
                    optionsChanged();
                  }}
                  onPatterns={(value) => {
                    update({ ignorePatterns: value });
                    debounce("patterns", 600, optionsChanged);
                  }}
                />
              </div>
            </Show>
          </div>
          </Show>
          {props.actions}
        </div>
      </div>

      {/* The two columns */}
      <div class="ft-stage relative mx-3 mb-3 min-h-0 flex-1" data-direction={settings().direction}>
        <section class="ft-panel ft-folders" data-role={making() ? "to" : "from"} aria-label={t("folders")}>
          <div class="ft-head">
            <span class="ft-tag">{making() ? t("to") : t("from")}</span>
            <div class="flex min-w-0 flex-1 flex-col leading-tight">
              <b class="text-sm">{t("folders")}</b>
              <span class="truncate text-xs text-[var(--text-muted)]">{counts()}</span>
            </div>
            <Show when={!making() && folder()}>
              {(current) => (
                <>
                  <button type="button" class="ft-btn !px-2.5" onClick={chooseFolder} aria-label={t("open")} title={`${t("open")} ${mod()}O`}>
                    <Icon name="folder_open" size="w-4 h-4" />
                  </button>
                  <button type="button" class="ft-btn !px-2.5" onClick={rescan} disabled={busy()} aria-label={t("rescan")} title={t("rescan")}>
                    <Icon name="refresh" size="w-4 h-4" />
                  </button>
                  <button type="button" class="ft-btn !flex-initial font-mono !text-xs" onClick={closeFolder} title={t("closeFolder")} aria-label={`${t("closeFolder")}: ${current().label}`}>
                    <span class="max-w-36 truncate">{current().label}</span> ×
                  </button>
                </>
              )}
            </Show>
          </div>

          <Show
            when={making()}
            fallback={
              <Show when={tree()} fallback={dropZone()}>
                {(node) => (
                  <div class="min-h-0 flex-1 overflow-auto p-1.5">
                    <FolderTree
                      root={node()}
                      toggled={toggled()}
                      onToggle={toggleOpen}
                      openAll={node().dirCount + node().fileCount <= OPEN_LIMIT}
                      sizes={settings().sizes}
                      hidden={hidden()}
                      onHide={toggleHidden}
                      labels={treeLabels()}
                    />
                  </div>
                )}
              </Show>
            }
          >
            <div class="min-h-0 flex-1 overflow-auto p-1.5" data-preview={born() ? "born" : "still"} data-created={builder.done() ? "" : undefined}>
              <Show when={preview()} fallback={<p class="ft-fade m-0 p-6 text-center text-sm text-[var(--text-muted)]">{t("previewEmpty")}</p>}>
                {(node) => (
                  <FolderTree
                    root={node()}
                    toggled={toggled()}
                    onToggle={toggleOpen}
                    openAll={node().dirCount + node().fileCount <= OPEN_LIMIT}
                    labels={treeLabels()}
                  />
                )}
              </Show>
            </div>
            {createFooter()}
          </Show>
        </section>

        <section class="ft-panel ft-text" data-role={making() ? "from" : "to"} aria-label={t("textTitle")}>
          <div class="ft-head">
            <span class="ft-tag">{making() ? t("from") : t("to")}</span>
            <b class="flex-1 text-sm">{t("textTitle")}</b>
            <button type="button" class="ft-btn" onClick={paste}>
              {t("paste")}
            </button>
            <button type="button" class="ft-btn ft-btn-quiet" onClick={clear} disabled={!text()}>
              {t("clear")}
            </button>
          </div>
          <div class="ft-segments" role="group" aria-label={t("format")}>
            <For each={[...FORMATS]}>
              {(format) => (
                <button
                  type="button"
                  class="ft-segment"
                  aria-pressed={settings().format === format}
                  title={t.format(format)}
                  onClick={() => changeFormat(format)}
                  ref={(button) => {
                    // The lime pill is measured from the chosen button.
                    createEffect(() => {
                      t.short(format);
                      if (settings().format !== format) return;
                      const move = () => {
                        const pill = button.parentElement?.querySelector<HTMLElement>(".ft-segments-pill");
                        if (!pill) return;
                        pill.style.width = `${button.offsetWidth}px`;
                        pill.style.transform = `translateX(${button.offsetLeft}px)`;
                      };
                      queueMicrotask(move);
                      const observer = new ResizeObserver(move);
                      observer.observe(button);
                      onCleanup(() => observer.disconnect());
                    });
                  }}
                >
                  {t.short(format)}
                </button>
              )}
            </For>
            <span class="ft-segments-pill" aria-hidden="true" />
          </div>
          <StructureEditor
            ref={(element) => (editor = element)}
            label={t("editorLabel")}
            placeholder={t("placeholder")}
            value={text()}
            version={`${settings().format}:${tree() ? "scan" : "text"}`}
            onInput={typed}
          />
          <div class="ft-foot">
            <Show when={info()}>
              <span class="ft-fade basis-full truncate text-xs text-[var(--text-muted)]">{info()}</span>
            </Show>
            <button type="button" class="ft-btn !h-10" onClick={save} title={`${mod()}S`}>
              {t("save")}
            </button>
            <button type="button" class="ft-btn !h-10" onClick={copyForReadme}>
              {copied() === "copiedBlock" || copied() === "copiedList" ? "✓" : t("copyReadme")}
            </button>
            <button type="button" class="ft-btn !h-10 min-w-24" classList={{ "ft-btn-primary": !making() }} onClick={() => copy(text(), "copied")} title={`${mod()}⇧C`}>
              {copied() === "copied" ? "✓" : t("copy")}
            </button>
          </div>
        </section>

        <button type="button" class="ft-swap" onClick={swap} aria-label={`${t("swap")}: ${making() ? t("dirScan") : t("dirMake")}`} title={`${t("swap")} ${mod()}E`}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 8h15l-4-4M20 16H5l4 4" />
          </svg>
        </button>
      </div>

      <Show when={busy() || status().message}>
        <div class="ft-toast" role="status">
          <Show when={busy()}>
            <Spinner size="sm" />
          </Show>
          <span class={`min-w-0 truncate ${status().tone === "error" ? "text-[var(--danger)]" : ""}`} title={status().message}>
            {status().message}
          </span>
          <Show when={status().undo !== undefined}>
            <button type="button" class="flex-none cursor-pointer border-0 bg-transparent p-0 font-semibold text-[var(--accent)] hover:underline" onClick={undo}>
              {t("undo")}
            </button>
          </Show>
        </div>
      </Show>

      <Show when={dropHover()}>
        <div class="ft-fade pointer-events-none absolute inset-2 z-30 flex items-center justify-center rounded-[var(--radius-xl)] border-2 border-dashed border-[var(--accent)] bg-[color-mix(in_srgb,var(--bg)_85%,var(--accent))] text-lg font-semibold text-[var(--accent)]">
          {t("drop")}
        </div>
      </Show>

      <CommandPalette
        open={paletteOpen()}
        onClose={() => setPaletteOpen(false)}
        commands={commands()}
        placeholder={t("commandsPlaceholder")}
        emptyText={t("commandsEmpty")}
      />
    </div>
  );
}
