/**
 * Preferences the workbench remembers between visits, in localStorage. Every
 * read and write is best-effort: a missing, blocked or hand-edited value
 * falls back to the default instead of breaking the editor.
 */

import { DEFAULT_IGNORE, FORMATS, type Format } from "core";

/** Which side is the source: folders to text, or text to folders. */
export type Direction = "scan" | "make";

export interface Settings {
  direction: Direction;
  format: Format;
  /** "all" or a number of levels. */
  depth: string;
  sizes: boolean;
  gitignore: boolean;
  symlinks: boolean;
  ignorePatterns: string;
  lastFolderKey: string;
  lastFolderLabel: string;
  lastDestinationKey: string;
  writeReadme: boolean;
  openAfterBuild: boolean;
}

export const DEPTH_CHOICES = ["all", "1", "2", "3", "4", "5", "6", "8", "10"];

export const DEFAULT_PATTERNS = DEFAULT_IGNORE.join("\n") + "\n";

export const DEFAULT_SETTINGS: Settings = {
  direction: "scan",
  format: "tree",
  depth: "all",
  sizes: false,
  gitignore: false,
  symlinks: false,
  ignorePatterns: DEFAULT_PATTERNS,
  lastFolderKey: "",
  lastFolderLabel: "",
  lastDestinationKey: "",
  writeReadme: false,
  openAfterBuild: true,
};

const STORAGE_KEY = "foltree.settings";

export function loadSettings(): Settings {
  const settings = { ...DEFAULT_SETTINGS };
  let stored: unknown;
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
  } catch {
    return settings;
  }
  if (!stored || typeof stored !== "object") return settings;
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
    const value = (stored as Record<string, unknown>)[key];
    // A value of the wrong type (an edited file, an older version) is ignored.
    if (value !== undefined && typeof value === typeof DEFAULT_SETTINGS[key]) {
      (settings as Record<string, unknown>)[key] = value;
    }
  }
  if (settings.direction !== "make") settings.direction = "scan";
  if (!DEPTH_CHOICES.includes(settings.depth)) settings.depth = "all";
  if (!FORMATS.includes(settings.format)) settings.format = "tree";
  return settings;
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // remembering preferences is a convenience, never a failure
  }
}
