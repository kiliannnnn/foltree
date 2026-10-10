import { Button, Checkbox, Dialog, Icon } from "@galaxy/ui";
import { MemoryTarget, build, plan, render, safeName, writeReadme, type Node } from "core";
import { Show, createResource, createSignal, onMount } from "solid-js";
import type { Translator } from "./i18n";
import type { Destination, Platform } from "./platform";
import type { Settings } from "./settings";

export interface BuildResult {
  message: string;
  destinationKey?: string;
  writeReadme: boolean;
  openAfterBuild: boolean;
}

export interface BuildDialogProps {
  tree: Node;
  platform: Platform;
  settings: Settings;
  t: Translator;
  onDone(result: BuildResult): void;
  onCancel(): void;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function BuildDialog(props: BuildDialogProps) {
  const t = props.t;
  const [destination, setDestination] = createSignal<Destination | null>(null);
  const [readme, setReadme] = createSignal(props.settings.writeReadme);
  const [open, setOpen] = createSignal(props.settings.openAfterBuild);
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal("");

  // Counted from the tree; a named root is created too, so it counts as a folder.
  const folders = props.tree.dirCount + (props.tree.name ? 1 : 0);
  const files = props.tree.fileCount;
  const entries = plan(props.tree);
  const top = props.tree.name ? safeName(props.tree.name) : null;
  const preview = render(props.tree, "tree");

  onMount(async () => {
    const key = props.settings.lastDestinationKey;
    if (key && props.platform.reopenDestination) {
      setDestination(await props.platform.reopenDestination(key).catch(() => null));
    }
  });

  // What building into the chosen folder means, re-read when it changes.
  const [notes] = createResource(destination, async (dest) => {
    const lines: string[] = [];
    if (top) {
      const existing = await dest.target.stat(top);
      lines.push(existing?.isDir ? t("dialogExistsTop", { name: top }) : t("dialogNewTop", { name: top }));
    } else {
      lines.push(t("dialogFragment"));
    }
    let existingFiles = 0;
    for (const entry of entries) {
      if (!entry.isDir && (await dest.target.stat(entry.path))) existingFiles++;
    }
    if (existingFiles) lines.push(t("dialogExisting", { count: existingFiles }));
    return lines.join(" ");
  });

  const choose = async () => {
    setError("");
    try {
      const chosen = await props.platform.chooseDestination?.();
      if (chosen) setDestination(chosen);
    } catch (err) {
      setError(errorText(err));
    }
  };

  const create = async () => {
    const dest = destination();
    if (!dest || busy()) return;
    setBusy(true);
    setError("");
    try {
      const created = await build(props.tree, dest.target);
      const wroteReadme = readme() ? (await writeReadme(props.tree, dest.target)) !== null : false;
      const planned = entries.filter((entry) => !entry.isDir).length;
      const createdSet = new Set(created);
      const kept = planned - entries.filter((entry) => !entry.isDir && createdSet.has(entry.path)).length;

      let message = t("created", { count: created.length, where: dest.label });
      if (wroteReadme) message += t("createdReadme");
      if (kept > 0) message += t("keptFiles", { count: kept });
      if (open() && dest.reveal) await dest.reveal(top ?? "").catch(() => undefined);
      props.onDone({ message: message + ".", destinationKey: dest.key, writeReadme: readme(), openAfterBuild: open() });
    } catch (err) {
      setError(t("dialogFailed", { error: errorText(err) }));
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    if (busy()) return;
    setBusy(true);
    setError("");
    try {
      const target = new MemoryTarget();
      await build(props.tree, target);
      if (readme()) await writeReadme(props.tree, target);
      const name = `${top || "structure"}.zip`;
      const where = await props.platform.saveFile(name, target.toZip(), "application/zip");
      if (where === null) {
        setBusy(false);
        return;
      }
      props.onDone({
        message: t("zipSaved", { name: where, count: target.entries.size }),
        writeReadme: readme(),
        openAfterBuild: open(),
      });
    } catch (err) {
      setError(t("dialogFailed", { error: errorText(err) }));
      setBusy(false);
    }
  };

  const canWrite = () => Boolean(props.platform.chooseDestination);

  return (
    <Dialog
      open
      width={620}
      onClose={() => !busy() && props.onCancel()}
      title={t("dialogTitle", { counts: t.countsAnd(folders, files) })}
      footer={
        <div class="flex w-full flex-wrap items-center justify-end gap-2">
          <Button variant="ghost" onClick={props.onCancel} disabled={busy()}>
            {t("dialogCancel")}
          </Button>
          <Show when={props.platform.kind === "web"}>
            <Button
              variant={canWrite() ? "secondary" : "primary"}
              onClick={downloadZip}
              disabled={busy()}
              iconLeft={<Icon name="download" size="w-4 h-4" />}
            >
              {t("dialogZip")}
            </Button>
          </Show>
          <Show when={canWrite()}>
            <Button onClick={create} disabled={!destination()} loading={busy()} iconLeft={<Icon name="folder_plus" size="w-4 h-4" />}>
              {t("dialogCreate")}
            </Button>
          </Show>
        </div>
      }
    >
      <div
        class="flex flex-col gap-3"
        onKeyDown={(event) => {
          if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) {
            event.preventDefault();
            canWrite() ? create() : downloadZip();
          }
        }}
      >
        <Show
          when={canWrite()}
          fallback={<p class="text-sm text-[var(--text-muted)]">{t("dialogNoWrite")}</p>}
        >
          <div class="flex items-center gap-2">
            <span class="shrink-0 text-sm text-[var(--text-muted)]">{t("dialogIn")}</span>
            <div class="min-w-0 flex-1 truncate rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-2 font-mono text-sm">
              {destination()?.label ?? "—"}
            </div>
            <Button variant="secondary" onClick={choose} disabled={busy()} iconLeft={<Icon name="folder_open" size="w-4 h-4" />}>
              {t("dialogChoose")}
            </Button>
          </div>
          <p class="min-h-5 text-sm text-[var(--text-muted)]">
            {destination() ? (notes() ?? "") : t("dialogNoDestination")}
          </p>
        </Show>

        <pre class="max-h-72 overflow-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-sunken)] p-3 font-mono text-[13px] leading-5">
          {preview}
        </pre>

        <div class="flex flex-col gap-2">
          <Checkbox label={t("dialogReadme")} checked={readme()} onChange={(event) => setReadme(event.currentTarget.checked)} />
          <Show when={props.platform.kind === "desktop"}>
            <Checkbox label={t("dialogOpen")} checked={open()} onChange={(event) => setOpen(event.currentTarget.checked)} />
          </Show>
        </div>

        <Show when={error()}>
          <p role="alert" class="text-sm text-[var(--danger)]">
            {error()}
          </p>
        </Show>
      </div>
    </Dialog>
  );
}
