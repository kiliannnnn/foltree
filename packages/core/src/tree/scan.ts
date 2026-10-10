/** A folder -> Node, through any `ScanSource`. */

import { IgnoreRules } from "./ignore.js";
import { Node } from "./node.js";

export class ScanError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScanError";
  }
}

export interface ScanEntry {
  name: string;
  isDir: boolean;
  /** Byte size of a file, when sizes were requested and could be read. */
  size?: number | null;
  /**
   * A stable identity for a directory (its real path), used to stop at
   * symlink loops. Sources without symlinks can leave it out.
   */
  key?: string;
}

export interface ListOptions {
  sizes: boolean;
  followSymlinks: boolean;
}

/**
 * The folder being scanned. Paths are relative to its root, use `/`, and the
 * root itself is "". Each app supplies its own: Node's `fs` for the CLI,
 * Tauri commands for the desktop app, a directory handle on the web.
 */
export interface ScanSource {
  /** Display name of the root folder. */
  readonly name: string;
  /** Identity of the root, see `ScanEntry.key`. */
  readonly rootKey?: string;
  /** The entries of a directory. Throws when it cannot be read. */
  list(path: string, options: ListOptions): Promise<ScanEntry[]>;
  /** A text file's contents, or null when it does not exist. */
  readText?(path: string): Promise<string | null>;
}

export interface ScanOptions {
  rules?: IgnoreRules | null;
  /**
   * Levels below the root to list; the root is depth 0, so 1 lists its
   * direct children only. Directories cut off are marked `truncated`.
   */
  maxDepth?: number | null;
  sizes?: boolean;
  /** Also apply the scanned folder's own `.gitignore`. */
  gitignore?: boolean;
  followSymlinks?: boolean;
  /** Checked between directories; throw from it to cancel a long scan. */
  signal?: AbortSignal;
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Walk `source` and return the tree, directories first then files.
 * Unreadable directories are recorded on the node's `error` rather than
 * aborting the scan: one locked folder should not lose the whole structure.
 */
export async function scan(source: ScanSource, options: ScanOptions = {}): Promise<Node> {
  let rules = options.rules ?? new IgnoreRules();
  if (options.gitignore && source.readText) {
    const text = await source.readText(".gitignore");
    if (text) rules = new IgnoreRules(rules.patterns).addMany(text.split(/\r?\n/));
  }

  const listOptions: ListOptions = {
    sizes: options.sizes ?? false,
    followSymlinks: options.followSymlinks ?? false,
  };
  const maxDepth = options.maxDepth ?? null;
  const seen = new Set<string>(source.rootKey ? [source.rootKey] : []);
  const tree = Node.dir(source.name);

  const walk = async (node: Node, path: string, depth: number): Promise<void> => {
    options.signal?.throwIfAborted();

    if (maxDepth !== null && depth >= maxDepth) {
      try {
        node.truncated = (await source.list(path, listOptions)).length > 0;
      } catch {
        // an unreadable folder at the cut-off just shows no ellipsis
      }
      return;
    }

    let entries: ScanEntry[];
    try {
      entries = await source.list(path, listOptions);
    } catch (error) {
      node.error = message(error);
      return;
    }

    for (const entry of entries) {
      const childPath = path ? `${path}/${entry.name}` : entry.name;
      if (rules.match(childPath, entry.isDir)) continue;

      const child = new Node(entry.name, { isDir: entry.isDir });
      node.add(child);
      if (!entry.isDir) {
        if (listOptions.sizes) child.size = entry.size ?? null;
        continue;
      }
      if (entry.key !== undefined) {
        if (listOptions.followSymlinks && seen.has(entry.key)) {
          child.error = "symlink loop"; // don't recurse into ourselves
          continue;
        }
        seen.add(entry.key);
      }
      await walk(child, childPath, depth + 1);
    }
  };

  await walk(tree, "", 0);
  // Listing order is filesystem-dependent and would otherwise make output
  // differ across machines.
  tree.sort();
  return tree;
}
