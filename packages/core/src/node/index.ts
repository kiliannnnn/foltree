/**
 * Node.js adapters: scan and build real folders with `node:fs`. Kept out of
 * the main entry point so the browser and Tauri bundles never import `fs`.
 */

import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { BuildError, build as buildTree, writeReadme as writeTreeReadme, type BuildOptions, type BuildTarget } from "../tree/build.js";
import type { Node } from "../tree/node.js";
import { ScanError, scan as scanTree, type ScanEntry, type ScanOptions, type ScanSource } from "../tree/scan.js";

const FRIENDLY_ERRORS: Record<string, string> = {
  EACCES: "Permission denied",
  EPERM: "Operation not permitted",
  ENOENT: "No such file or directory",
  ENOTDIR: "Not a directory",
  ELOOP: "Too many levels of symbolic links",
};

function friendly(error: unknown): Error {
  const code = (error as NodeJS.ErrnoException).code;
  return new Error((code && FRIENDLY_ERRORS[code]) || (error as Error).message);
}

export function resolvePath(input: string): string {
  const expanded = input === "~" || input.startsWith("~/") ? path.join(os.homedir(), input.slice(1)) : input;
  return path.resolve(expanded);
}

function toNative(root: string, relative: string): string {
  return relative ? path.join(root, ...relative.split("/")) : root;
}

export async function nodeSource(root: string): Promise<ScanSource> {
  const absolute = resolvePath(root);
  let stats;
  try {
    stats = await fs.stat(absolute);
  } catch {
    throw new ScanError(`Not a directory: ${absolute}`);
  }
  if (!stats.isDirectory()) throw new ScanError(`Not a directory: ${absolute}`);

  return {
    name: path.basename(absolute) || absolute,
    rootKey: await fs.realpath(absolute),

    async list(relative, { sizes, followSymlinks }) {
      const dir = toNative(absolute, relative);
      let dirents;
      try {
        dirents = await fs.readdir(dir, { withFileTypes: true });
      } catch (error) {
        throw friendly(error);
      }
      const entries: ScanEntry[] = [];
      for (const dirent of dirents) {
        const full = path.join(dir, dirent.name);
        let isDir = dirent.isDirectory();
        if (!isDir && followSymlinks && dirent.isSymbolicLink()) {
          isDir = await fs.stat(full).then((s) => s.isDirectory(), () => false);
        }
        const entry: ScanEntry = { name: dirent.name, isDir };
        if (isDir) {
          entry.key = await fs.realpath(full).catch(() => full);
        } else if (sizes) {
          entry.size = await fs.lstat(full).then((s) => s.size, () => null);
        }
        entries.push(entry);
      }
      return entries;
    },

    async readText(relative) {
      try {
        return await fs.readFile(toNative(absolute, relative), "utf8");
      } catch {
        return null;
      }
    },
  };
}

export function nodeTarget(dest: string): BuildTarget {
  const absolute = resolvePath(dest);
  return {
    async mkdir(relative) {
      await fs.mkdir(toNative(absolute, relative), { recursive: true });
    },
    async stat(relative) {
      try {
        const stats = await fs.stat(toNative(absolute, relative));
        return { isDir: stats.isDirectory(), size: stats.size };
      } catch {
        return null;
      }
    },
    async writeFile(relative, contents) {
      await fs.writeFile(toNative(absolute, relative), contents, "utf8");
    },
  };
}

/** Scan a folder on disk. */
export async function scan(root: string, options: ScanOptions = {}): Promise<Node> {
  return scanTree(await nodeSource(root), options);
}

/** Build into a folder on disk and return the absolute paths created. */
export async function build(tree: Node, dest: string, options: BuildOptions = {}): Promise<string[]> {
  const absolute = resolvePath(dest);
  if (!options.dryRun) {
    try {
      await fs.mkdir(absolute, { recursive: true });
    } catch (error) {
      throw new BuildError(`Could not create ${absolute}: ${friendly(error).message}`);
    }
  }
  const created = await buildTree(tree, nodeTarget(absolute), options);
  return created.map((relative) => toNative(absolute, relative));
}

/** Write a README describing `tree`; null when an existing one was kept. */
export async function writeReadme(tree: Node, dest: string, format = "tree"): Promise<string | null> {
  const absolute = resolvePath(dest);
  await fs.mkdir(absolute, { recursive: true });
  const written = await writeTreeReadme(tree, nodeTarget(absolute), format);
  return written === null ? null : toNative(absolute, written);
}
