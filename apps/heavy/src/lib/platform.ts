/** The desktop platform: Tauri commands for the filesystem, native dialogs. */

import { invoke } from "@tauri-apps/api/core";
import { homeDir } from "@tauri-apps/api/path";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open, save } from "@tauri-apps/plugin-dialog";
import type { BuildTarget, ScanEntry, ScanSource } from "core";
import { copyText, type Destination, type OpenedFolder, type Platform } from "workbench";

let home: string | null = null;
homeDir().then((dir) => (home = dir.replace(/[\\/]+$/, "")), () => undefined);

/** Shorten the home folder to `~` for display. */
function displayPath(path: string): string {
  if (home && (path === home || path.startsWith(home + "/") || path.startsWith(home + "\\"))) {
    return "~" + path.slice(home.length);
  }
  return path;
}

function basename(path: string): string {
  return path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || path;
}

async function folderSource(path: string): Promise<OpenedFolder> {
  const key = await invoke<string>("folder_key", { path });
  const source: ScanSource = {
    name: basename(path),
    rootKey: key,
    list: (relative, { sizes, followSymlinks }) =>
      invoke<ScanEntry[]>("list_dir", { root: path, path: relative, sizes, followSymlinks }),
    readText: (relative) => invoke<string | null>("read_text", { root: path, path: relative }),
  };
  return { source, label: displayPath(path), key: path };
}

function destination(path: string): Destination {
  const target: BuildTarget = {
    mkdir: (relative) => invoke("make_dir", { root: path, path: relative }),
    stat: (relative) => invoke("stat_path", { root: path, path: relative }),
    writeFile: (relative, contents) => invoke("write_text", { root: path, path: relative, contents }),
  };
  return {
    label: displayPath(path),
    key: path,
    target,
    reveal: (relative) => invoke("open_folder", { root: path, path: relative }),
  };
}

async function isFolder(path: string): Promise<boolean> {
  return invoke("folder_key", { path }).then(() => true, () => false);
}

export const desktopPlatform: Platform = {
  kind: "desktop",
  canFollowSymlinks: true,

  async chooseFolder() {
    const path = await open({ directory: true, title: "Select a folder to scan" });
    return typeof path === "string" ? folderSource(path) : null;
  },

  async reopenFolder(key) {
    return folderSource(key);
  },

  async chooseDestination() {
    const path = await open({ directory: true, title: "Where should the structure be created?" });
    return typeof path === "string" ? destination(path) : null;
  },

  async reopenDestination(key) {
    return (await isFolder(key)) ? destination(key) : null;
  },

  async saveFile(name, data, _mime) {
    const extension = name.slice(name.lastIndexOf(".") + 1);
    const path = await save({
      title: "Save structure",
      defaultPath: name,
      filters: [
        { name: extension.toUpperCase(), extensions: [extension] },
        { name: "All files", extensions: ["*"] },
      ],
    });
    if (!path) return null;
    const contents = typeof data === "string" ? data : new TextDecoder().decode(data);
    await invoke("write_text", { root: path, path: "", contents });
    return displayPath(path);
  },

  copyText,

  watchFolderDrops(onFolder, onHover) {
    let unlisten: (() => void) | null = null;
    let disposed = false;
    let webview;
    try {
      webview = getCurrentWebview();
    } catch {
      return () => undefined; // outside Tauri (a plain browser tab): no drops
    }
    webview
      .onDragDropEvent(async (event) => {
        const payload = event.payload;
        if (payload.type === "enter" || payload.type === "over") onHover(true);
        else if (payload.type === "leave") onHover(false);
        else if (payload.type === "drop") {
          onHover(false);
          const path = payload.paths[0];
          if (path && (await isFolder(path))) onFolder(await folderSource(path));
        }
      })
      .then((stop) => {
        if (disposed) stop();
        else unlisten = stop;
      });
    return () => {
      disposed = true;
      unlisten?.();
    };
  },
};
