import type { BuildTarget, ScanSource } from "core";

/** A folder chosen for scanning. */
export interface OpenedFolder {
  source: ScanSource;
  /** Shown to the user, e.g. `~/Dev/app` or just `app` on the web. */
  label: string;
  /** Remembered between sessions so the folder can be reopened, when the platform can. */
  key?: string;
}

/** A folder chosen to build into. */
export interface Destination {
  label: string;
  key?: string;
  target: BuildTarget;
  /** Show a path (relative to the destination) in the file manager. */
  reveal?(path: string): Promise<void>;
}

/**
 * What the workbench needs from the app hosting it. The desktop app answers
 * with Tauri commands, the website with browser APIs.
 */
export interface Platform {
  kind: "desktop" | "web";
  /** Whether scans can follow symbolic links (browsers never see them). */
  canFollowSymlinks: boolean;
  chooseFolder(): Promise<OpenedFolder | null>;
  reopenFolder?(key: string): Promise<OpenedFolder | null>;
  /** Absent when the platform cannot write folders; the zip download remains. */
  chooseDestination?(): Promise<Destination | null>;
  reopenDestination?(key: string): Promise<Destination | null>;
  /** Save a file the user names; returns where it went, or null when cancelled. */
  saveFile(name: string, data: string | Uint8Array, mime: string): Promise<string | null>;
  copyText(text: string): Promise<void>;
  /**
   * Call `onFolder` when a folder is dropped on the window and `onHover` while
   * one is dragged over it. Returns an unsubscribe function.
   */
  watchFolderDrops?(onFolder: (folder: OpenedFolder) => void, onHover: (hovering: boolean) => void): () => void;
}
