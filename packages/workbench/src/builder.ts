/** Creating the previewed structure: the destination, the run and its outcome. */

import { MemoryTarget, build, parse, plan, safeName, writeReadme, type Node } from "core";
import { createEffect, createResource, createSignal, on } from "solid-js";
import type { Translator } from "./i18n";
import type { Destination, Platform } from "./platform";
import type { Settings } from "./settings";

/** Beyond this many entries, existing files are not counted before building. */
const CHECK_LIMIT = 500;

export interface BuilderOptions {
  platform: Platform;
  t: Translator;
  text(): string;
  /** The parsed text, shown in the folders column. */
  preview(): Node | null;
  settings(): Settings;
  update(patch: Partial<Settings>): void;
  report(message: string, error?: boolean): void;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const topName = (tree: Node) => (tree.name ? safeName(tree.name) : null);

export function createBuilder(options: BuilderOptions) {
  const { platform, t } = options;
  const [destination, setDestination] = createSignal<Destination | null>(null);
  const [busy, setBusy] = createSignal(false);
  /** Set after a successful run, until the text or the destination changes. */
  const [done, setDone] = createSignal<{ reveal?(): void } | null>(null);

  createEffect(on([options.text, destination], () => setDone(null), { defer: true }));

  const reopen = async () => {
    const key = options.settings().lastDestinationKey;
    if (destination() || !key || !platform.reopenDestination) return;
    setDestination(await platform.reopenDestination(key).catch(() => null));
  };

  // What building into the chosen folder means, re-read when either changes.
  const [notes] = createResource(
    () => {
      const dest = destination();
      const tree = options.preview();
      return dest && tree ? { dest, tree } : null;
    },
    async ({ dest, tree }) => {
      try {
        const lines: string[] = [];
        const top = topName(tree);
        if (top) {
          const existing = await dest.target.stat(top);
          lines.push(existing?.isDir ? t("dialogExistsTop", { name: top }) : t("dialogNewTop", { name: top }));
        } else {
          lines.push(t("dialogFragment"));
        }
        const entries = plan(tree);
        if (entries.length <= CHECK_LIMIT) {
          let existingFiles = 0;
          for (const entry of entries) {
            if (!entry.isDir && (await dest.target.stat(entry.path))) existingFiles++;
          }
          if (existingFiles) lines.push(t("dialogExisting", { count: existingFiles }));
        }
        return lines.join(" ");
      } catch {
        return "";
      }
    },
  );

  const choose = async () => {
    try {
      const chosen = await platform.chooseDestination?.();
      if (!chosen) return;
      setDestination(chosen);
      if (chosen.key) options.update({ lastDestinationKey: chosen.key });
    } catch (error) {
      options.report(t("dialogFailed", { error: errorText(error) }), true);
    }
  };

  /** The text as it is now, not the preview, which lags behind typing. */
  const readTree = (): Node | null => {
    if (!options.text().trim()) {
      options.report(t("nothingToCreate"), true);
      return null;
    }
    try {
      return parse(options.text());
    } catch (error) {
      options.report(t("cannotRead", { error: errorText(error) }), true);
      return null;
    }
  };

  const create = async () => {
    const dest = destination();
    if (!dest) return choose();
    if (busy() || done()) return;
    const tree = readTree();
    if (!tree) return;
    setBusy(true);
    try {
      const settings = options.settings();
      const entries = plan(tree);
      const created = await build(tree, dest.target);
      const wroteReadme = settings.writeReadme ? (await writeReadme(tree, dest.target)) !== null : false;
      const createdSet = new Set(created);
      const kept = entries.filter((entry) => !entry.isDir && !createdSet.has(entry.path)).length;

      let message = t("created", { count: created.length, where: dest.label });
      if (wroteReadme) message += t("createdReadme");
      if (kept > 0) message += t("keptFiles", { count: kept });
      const reveal = dest.reveal ? () => void dest.reveal!(topName(tree) ?? "").catch(() => undefined) : undefined;
      if (settings.openAfterBuild) reveal?.();
      setDone({ reveal });
      options.report(message + ".");
    } catch (error) {
      options.report(t("dialogFailed", { error: errorText(error) }), true);
    } finally {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    if (busy()) return;
    const tree = readTree();
    if (!tree) return;
    setBusy(true);
    try {
      const target = new MemoryTarget();
      await build(tree, target);
      if (options.settings().writeReadme) await writeReadme(tree, target);
      const where = await platform.saveFile(`${topName(tree) || "structure"}.zip`, target.toZip(), "application/zip");
      if (where !== null) options.report(t("zipSaved", { name: where, count: target.entries.size }));
    } catch (error) {
      options.report(t("dialogFailed", { error: errorText(error) }), true);
    } finally {
      setBusy(false);
    }
  };

  return {
    canWrite: Boolean(platform.chooseDestination),
    destination,
    notes: () => (destination() ? (notes.latest ?? "") : ""),
    busy,
    done,
    reopen,
    choose,
    create: () => (platform.chooseDestination ? create() : downloadZip()),
    downloadZip,
  };
}
