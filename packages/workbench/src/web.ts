/**
 * The browser platform. Chromium browsers get real folder access through the
 * File System Access API; elsewhere folders are read through a directory
 * upload and structures are built as a zip download.
 */

import type { BuildTarget, ScanEntry, ScanSource } from "core";
import type { Destination, OpenedFolder, Platform } from "./platform";

// The File System Access API is not in every TypeScript DOM lib yet.
type DirHandle = any;
type FileHandle = any;

function hasPicker(name: "showDirectoryPicker" | "showSaveFilePicker"): boolean {
  return typeof window !== "undefined" && typeof (window as any)[name] === "function";
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

function parts(path: string): string[] {
  return path ? path.split("/") : [];
}

// --------------------------------------------------------------------------
// Reading
// --------------------------------------------------------------------------

export function directoryHandleSource(root: DirHandle): ScanSource {
  const dirs = new Map<string, DirHandle>([["", root]]);

  const dirAt = async (path: string): Promise<DirHandle> => {
    const cached = dirs.get(path);
    if (cached) return cached;
    const slash = path.lastIndexOf("/");
    const parent = await dirAt(slash === -1 ? "" : path.slice(0, slash));
    const handle = await parent.getDirectoryHandle(path.slice(slash + 1));
    dirs.set(path, handle);
    return handle;
  };

  return {
    name: root.name,
    async list(path, { sizes }) {
      const dir = await dirAt(path);
      const entries: ScanEntry[] = [];
      for await (const [name, handle] of dir.entries() as AsyncIterable<[string, DirHandle | FileHandle]>) {
        if (handle.kind === "directory") {
          dirs.set(path ? `${path}/${name}` : name, handle);
          entries.push({ name, isDir: true });
        } else {
          const size = sizes ? await handle.getFile().then((file: File) => file.size, () => null) : undefined;
          entries.push({ name, isDir: false, size });
        }
      }
      return entries;
    },
    async readText(path) {
      try {
        const segments = parts(path);
        const dir = await dirAt(segments.slice(0, -1).join("/"));
        const file: File = await (await dir.getFileHandle(segments[segments.length - 1])).getFile();
        return await file.text();
      } catch {
        return null;
      }
    },
  };
}

interface MemoryDir {
  dirs: Map<string, MemoryDir>;
  files: Map<string, File>;
}

/**
 * A source over the files of a directory upload (`<input webkitdirectory>`).
 * Browsers only list files there, so empty folders do not show up.
 */
export function fileListSource(files: ArrayLike<File>): ScanSource {
  const root: MemoryDir = { dirs: new Map(), files: new Map() };
  let name = "";
  for (const file of Array.from(files)) {
    const segments = (file.webkitRelativePath || file.name).split("/");
    if (segments.length > 1) name ||= segments.shift()!;
    let dir = root;
    for (const segment of segments.slice(0, -1)) {
      let next = dir.dirs.get(segment);
      if (!next) dir.dirs.set(segment, (next = { dirs: new Map(), files: new Map() }));
      dir = next;
    }
    dir.files.set(segments[segments.length - 1], file);
  }

  const dirAt = (path: string): MemoryDir => {
    let dir = root;
    for (const segment of parts(path)) {
      const next = dir.dirs.get(segment);
      if (!next) throw new Error("No such folder");
      dir = next;
    }
    return dir;
  };

  return {
    name: name || "folder",
    async list(path, { sizes }) {
      const dir = dirAt(path);
      return [
        ...[...dir.dirs.keys()].map((entry) => ({ name: entry, isDir: true })),
        ...[...dir.files].map(([entry, file]) => ({ name: entry, isDir: false, size: sizes ? file.size : undefined })),
      ];
    },
    async readText(path) {
      const segments = parts(path);
      try {
        return (await dirAt(segments.slice(0, -1).join("/")).files.get(segments[segments.length - 1])?.text()) ?? null;
      } catch {
        return null;
      }
    },
  };
}

function readAllEntries(reader: any): Promise<any[]> {
  // readEntries returns results in batches until it returns an empty one.
  return new Promise((resolve, reject) => {
    const all: any[] = [];
    const next = () =>
      reader.readEntries((batch: any[]) => {
        if (!batch.length) return resolve(all);
        all.push(...batch);
        next();
      }, reject);
    next();
  });
}

/** A source over a dropped folder in browsers without directory handles. */
export function entrySource(root: any): ScanSource {
  const dirAt = (path: string): Promise<any> =>
    path
      ? new Promise((resolve, reject) => root.getDirectory(path, {}, resolve, reject))
      : Promise.resolve(root);

  return {
    name: root.name,
    async list(path, { sizes }) {
      const entries = await readAllEntries((await dirAt(path)).createReader());
      return Promise.all(
        entries.map(async (entry): Promise<ScanEntry> => {
          if (entry.isDirectory) return { name: entry.name, isDir: true };
          const size = sizes
            ? await new Promise<number | null>((resolve) => entry.file((file: File) => resolve(file.size), () => resolve(null)))
            : undefined;
          return { name: entry.name, isDir: false, size };
        }),
      );
    },
    async readText(path) {
      return new Promise((resolve) =>
        root.getFile(path, {}, (entry: any) => entry.file((file: File) => file.text().then(resolve, () => resolve(null))), () => resolve(null)),
      );
    },
  };
}

// --------------------------------------------------------------------------
// Writing
// --------------------------------------------------------------------------

export function directoryHandleTarget(root: DirHandle): BuildTarget {
  const dirAt = async (path: string, create: boolean): Promise<DirHandle> => {
    let dir = root;
    for (const segment of parts(path)) dir = await dir.getDirectoryHandle(segment, { create });
    return dir;
  };
  const split = (path: string): [string, string] => {
    const slash = path.lastIndexOf("/");
    return slash === -1 ? ["", path] : [path.slice(0, slash), path.slice(slash + 1)];
  };

  return {
    async mkdir(path) {
      await dirAt(path, true);
    },
    async stat(path) {
      const [parent, name] = split(path);
      let dir: DirHandle;
      try {
        dir = await dirAt(parent, false);
      } catch {
        return null;
      }
      try {
        await dir.getDirectoryHandle(name);
        return { isDir: true, size: 0 };
      } catch {
        // not a folder, maybe a file
      }
      try {
        const file: File = await (await dir.getFileHandle(name)).getFile();
        return { isDir: false, size: file.size };
      } catch {
        return null;
      }
    },
    async writeFile(path, contents) {
      const [parent, name] = split(path);
      const handle = await (await dirAt(parent, true)).getFileHandle(name, { create: true });
      const writable = await handle.createWritable();
      await writable.write(contents);
      await writable.close();
    },
  };
}

export function downloadFile(name: string, data: string | Uint8Array, mime: string): void {
  const blob = new Blob([data as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // older browsers, or a page without clipboard permission
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("the browser refused");
}

// --------------------------------------------------------------------------
// The platform
// --------------------------------------------------------------------------

function pickWithInput(): Promise<OpenedFolder | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    (input as any).webkitdirectory = true;
    input.multiple = true;
    input.addEventListener("change", () => {
      const files = input.files;
      if (!files || !files.length) return resolve(null);
      const source = fileListSource(files);
      resolve({ source, label: source.name });
    });
    input.addEventListener("cancel", () => resolve(null));
    input.click();
  });
}

async function folderFromDataTransfer(data: DataTransfer): Promise<OpenedFolder | null> {
  const item = Array.from(data.items).find((entry) => entry.kind === "file");
  if (!item) return null;
  if (typeof (item as any).getAsFileSystemHandle === "function") {
    const handle = await (item as any).getAsFileSystemHandle();
    if (handle?.kind === "directory") return { source: directoryHandleSource(handle), label: handle.name };
    return null;
  }
  const entry = (item as any).webkitGetAsEntry?.();
  if (entry?.isDirectory) return { source: entrySource(entry), label: entry.name };
  return null;
}

export function webPlatform(): Platform {
  return {
    kind: "web",
    canFollowSymlinks: false,

    async chooseFolder() {
      if (!hasPicker("showDirectoryPicker")) return pickWithInput();
      try {
        const handle = await (window as any).showDirectoryPicker({ id: "foltree-scan", mode: "read" });
        return { source: directoryHandleSource(handle), label: handle.name };
      } catch (error) {
        if (isAbort(error)) return null;
        throw error;
      }
    },

    chooseDestination: hasPicker("showDirectoryPicker")
      ? async (): Promise<Destination | null> => {
          try {
            const handle = await (window as any).showDirectoryPicker({ id: "foltree-build", mode: "readwrite" });
            return { label: handle.name, target: directoryHandleTarget(handle) };
          } catch (error) {
            if (isAbort(error)) return null;
            throw error;
          }
        }
      : undefined,

    async saveFile(name, data, mime) {
      if (hasPicker("showSaveFilePicker")) {
        try {
          const extension = name.slice(name.lastIndexOf("."));
          const handle = await (window as any).showSaveFilePicker({
            suggestedName: name,
            types: [{ description: name, accept: { [mime]: [extension] } }],
          });
          const writable = await handle.createWritable();
          await writable.write(data);
          await writable.close();
          return handle.name as string;
        } catch (error) {
          if (isAbort(error)) return null;
          throw error;
        }
      }
      downloadFile(name, data, mime);
      return name;
    },

    copyText,

    watchFolderDrops(onFolder, onHover) {
      let depth = 0;
      const carriesFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");
      const enter = (event: DragEvent) => {
        if (!carriesFiles(event)) return;
        depth++;
        onHover(true);
      };
      const leave = (event: DragEvent) => {
        if (!carriesFiles(event)) return;
        depth = Math.max(0, depth - 1);
        if (!depth) onHover(false);
      };
      const over = (event: DragEvent) => {
        if (carriesFiles(event)) event.preventDefault();
      };
      const drop = async (event: DragEvent) => {
        if (!carriesFiles(event) || !event.dataTransfer) return;
        event.preventDefault();
        depth = 0;
        onHover(false);
        const folder = await folderFromDataTransfer(event.dataTransfer);
        if (folder) onFolder(folder);
      };
      window.addEventListener("dragenter", enter);
      window.addEventListener("dragleave", leave);
      window.addEventListener("dragover", over);
      window.addEventListener("drop", drop);
      return () => {
        window.removeEventListener("dragenter", enter);
        window.removeEventListener("dragleave", leave);
        window.removeEventListener("dragover", over);
        window.removeEventListener("drop", drop);
      };
    },
  };
}
