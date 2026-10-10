/** Node -> text, in every supported output format. */

import { Node } from "./node.js";

/** Connector glyphs per style: branch, last branch, guide, blank. */
type Glyphs = readonly [string, string, string, string];
const UNICODE: Glyphs = ["├── ", "└── ", "│   ", "    "];
const ASCII: Glyphs = ["|-- ", "`-- ", "|   ", "    "];

export const TRUNCATED_MARK = "...";

export const FORMATS = ["tree", "ascii", "indented", "markdown", "json", "yaml", "paths"] as const;
export type Format = (typeof FORMATS)[number];

/** Human-facing labels, in menu order. */
export const FORMAT_LABELS: Record<Format, string> = {
  tree: "Tree",
  ascii: "ASCII Tree",
  indented: "Indented",
  markdown: "Markdown",
  json: "JSON",
  yaml: "YAML",
  paths: "Path list",
};

/** Names accepted from older versions and the CLI, mapped onto current formats. */
export const ALIASES: Record<string, Format> = {
  "clean tree": "tree",
  clean: "tree",
  cleantree: "tree",
  md: "markdown",
  yml: "yaml",
  txt: "indented",
  path: "paths",
  list: "paths",
  find: "paths",
};

export class UnknownFormatError extends Error {
  constructor(name: string) {
    super(`Unknown format '${name}'. Choose one of: ${[...FORMATS].sort().join(", ")}`);
    this.name = "UnknownFormatError";
  }
}

/** Map a user-supplied format name onto a format key. */
export function resolveFormat(name: string): Format {
  const key = (name ?? "").trim().toLowerCase();
  if ((FORMATS as readonly string[]).includes(key)) return key as Format;
  if (key in ALIASES) return ALIASES[key];
  for (const [format, label] of Object.entries(FORMAT_LABELS)) {
    if (label.toLowerCase() === key) return format as Format;
  }
  throw new UnknownFormatError(name);
}

/** Human readable byte count. 1 KB == 1024 B. */
export function formatSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) return "";
  let size = bytes;
  for (const unit of ["B", "KB", "MB", "GB", "TB"]) {
    if (size < 1024 || unit === "TB") {
      return unit === "B" ? `${Math.trunc(size)} B` : `${size.toFixed(1)} ${unit}`;
    }
    size /= 1024;
  }
  return `${size.toFixed(1)} TB`;
}

function hasSizes(node: Node): boolean {
  for (const entry of node.walk()) if (!entry.isDir && entry.size !== null) return true;
  return false;
}

/**
 * The display name, with a trailing `/` on directories. The slash is what
 * makes the text formats round-trip: without it a parser cannot tell an empty
 * directory from an extensionless file.
 */
function label(node: Node, stats: boolean): string {
  const name = node.isDir ? node.name + "/" : node.name;
  if (!stats) return name;

  if (node.isDir) {
    const files = node.fileCount;
    if (!files) return name;
    let details = `${files} file${files === 1 ? "" : "s"}`;
    // Text that was parsed rather than scanned has no sizes; "0 B" would be a
    // lie, so only the count is shown then.
    if (hasSizes(node)) details += `, ${formatSize(node.totalSize)}`;
    return `${name} (${details})`;
  }
  if (node.size === null) return name;
  return `${name} (${formatSize(node.size)})`;
}

function annotate(node: Node): string {
  return node.error ? `  [${node.error}]` : "";
}

/** The entries to print at the top level: an unnamed root is a fragment. */
function topLevel(root: Node): Node[] {
  return root.name ? [root] : root.children;
}

export function renderIndented(root: Node, stats = false, indent = 4): string {
  const lines: string[] = [];
  const pad = " ".repeat(indent);

  const emit = (node: Node, depth: number) => {
    lines.push(pad.repeat(depth) + label(node, stats) + annotate(node));
    for (const child of node.children) emit(child, depth + 1);
    if (node.truncated) lines.push(pad.repeat(depth + 1) + TRUNCATED_MARK);
  };

  for (const node of topLevel(root)) emit(node, 0);
  return lines.join("\n");
}

function renderBoxTree(root: Node, glyphs: Glyphs, stats: boolean): string {
  const [branch, lastBranch, guide, blank] = glyphs;
  const lines = root.name ? [label(root, stats) + annotate(root)] : [];

  const emit = (node: Node, prefix: string) => {
    // null stands for the "..." line of a truncated directory.
    const entries: (Node | null)[] = [...node.children];
    if (node.truncated) entries.push(null);

    entries.forEach((child, index) => {
      const isLast = index === entries.length - 1;
      const connector = isLast ? lastBranch : branch;
      if (child === null) {
        lines.push(prefix + connector + TRUNCATED_MARK);
        return;
      }
      lines.push(prefix + connector + label(child, stats) + annotate(child));
      if (child.isDir) emit(child, prefix + (isLast ? blank : guide));
    });
  };

  emit(root, "");
  return lines.join("\n");
}

export function renderTree(root: Node, stats = false): string {
  return renderBoxTree(root, UNICODE, stats);
}

export function renderAscii(root: Node, stats = false): string {
  return renderBoxTree(root, ASCII, stats);
}

export function renderMarkdown(root: Node, stats = false): string {
  const lines: string[] = [];

  const emit = (node: Node, depth: number) => {
    const text = node.isDir ? `**${label(node, stats)}**` : `\`${label(node, stats)}\``;
    lines.push(`${"  ".repeat(depth)}- ${text}`);
    for (const child of node.children) emit(child, depth + 1);
    if (node.truncated) lines.push(`${"  ".repeat(depth + 1)}- ${TRUNCATED_MARK}`);
  };

  for (const node of topLevel(root)) emit(node, 0);
  return lines.join("\n");
}

/** One full path per line, the shape `find` and `git ls-files` print. */
export function renderPaths(root: Node, stats = false): string {
  const lines: string[] = [];

  const emit = (node: Node, prefix: string) => {
    lines.push(prefix + label(node, stats) + annotate(node));
    if (!node.isDir) return;
    const inner = prefix + node.name + "/";
    for (const child of node.children) emit(child, inner);
    if (node.truncated) lines.push(inner + TRUNCATED_MARK);
  };

  for (const node of topLevel(root)) emit(node, "");
  return lines.join("\n");
}

export function renderJson(root: Node, stats = false): string {
  const data = root.toData();
  if (!stats) {
    const strip = (entry: { size?: number; children?: unknown[] }) => {
      delete entry.size;
      for (const child of entry.children ?? []) strip(child as typeof entry);
    };
    strip(data);
  }
  return JSON.stringify(data, null, 2);
}

function needsQuotes(text: string): boolean {
  return /[:#{}[\]&*!|>'"%@`,]/.test(text) || text !== text.trim();
}

function yamlLabel(node: Node, stats: boolean): string {
  const text = label(node, stats);
  return needsQuotes(text) ? `'${text}'` : text;
}

/**
 * A deliberately small YAML dialect that stays readable in a README:
 * directories become mapping keys ending in `/:`, files plain scalars. The
 * parser reads it back, and it is valid YAML for any parser too.
 */
export function renderYaml(root: Node, stats = false): string {
  const lines: string[] = [];

  const emitChildren = (node: Node, indent: number) => {
    const pad = " ".repeat(indent);
    for (const child of node.children) {
      if (!child.isDir) {
        lines.push(`${pad}- ${yamlLabel(child, stats)}`);
      } else if (child.children.length || child.truncated) {
        lines.push(`${pad}- ${yamlLabel(child, stats)}:`);
        emitChildren(child, indent + 4);
      } else {
        lines.push(`${pad}- ${yamlLabel(child, stats)}: []`);
      }
    }
    if (node.truncated) lines.push(`${pad}- '${TRUNCATED_MARK}'`);
  };

  if (!root.name) {
    emitChildren(root, 0); // a fragment is a top-level list
  } else if (root.children.length || root.truncated) {
    lines.push(`${yamlLabel(root, stats)}:`);
    emitChildren(root, 2);
  } else {
    lines.push(`${yamlLabel(root, stats)}: []`);
  }
  return lines.join("\n");
}

const RENDERERS: Record<Format, (root: Node, stats?: boolean) => string> = {
  tree: renderTree,
  ascii: renderAscii,
  indented: renderIndented,
  markdown: renderMarkdown,
  json: renderJson,
  yaml: renderYaml,
  paths: renderPaths,
};

export function render(root: Node, format: string = "tree", stats = false): string {
  return RENDERERS[resolveFormat(format)](root, stats);
}
