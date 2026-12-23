/**
 * Text -> Node, with format auto-detection.
 *
 * Structures arrive from many places (this app, the `tree` command, Windows
 * `tree /F`, `find`, `git ls-files`, and above all chat assistants), so the
 * reader is deliberately forgiving:
 *
 * - only the first fenced code block is read when the text contains one, so a
 *   whole chat answer can be pasted as-is
 * - trailing comments (`# entry point`, `// helpers`, `<- docs`) are dropped
 * - any connector width works: `├──`, `├─`, `|--`, `+---`, `\---`, and guide
 *   columns of any width, not just four
 * - `tree`'s "3 directories, 5 files" footer and folder emoji are ignored
 */

import { Node } from "./node.js";
import { TRUNCATED_MARK, resolveFormat, type Format } from "./render.js";

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParseError";
  }
}

// Extensionless names that are almost always files, and dot-names that are
// almost always directories. Without these the "does it contain a dot?" guess
// turns LICENSE into a folder and .github into a file.
const KNOWN_FILES = new Set([
  "dockerfile", "makefile", "license", "licence", "readme", "changelog",
  "contributing", "authors", "notice", "procfile", "gemfile", "rakefile",
  "vagrantfile", "jenkinsfile", "cname", "codeowners", "copying", "install",
  "news", "todo", "version", ".gitignore", ".gitattributes", ".gitmodules",
  ".dockerignore", ".editorconfig", ".npmrc", ".nvmrc", ".env", ".babelrc",
  ".eslintrc", ".prettierrc", ".gitkeep", ".keep", "brewfile", "podfile",
  "justfile", "caddyfile", "containerfile", "pipfile", "berksfile",
]);
const KNOWN_DIRS = new Set([
  ".git", ".github", ".gitlab", ".vscode", ".idea", ".venv", ".circleci",
  ".husky", ".config", ".cache", "node_modules", "__pycache__", "venv",
  ".devcontainer", ".storybook", ".changeset", ".cargo", ".svn", ".hg",
]);

const STATS_SUFFIX = /\s*\((?:\d+\s+files?(?:,\s*)?)?(?:[\d.]+\s*(?:B|KB|MB|GB|TB))?\)\s*$/;
const ERROR_SUFFIX = /\s{2}\[[^\]]*\]\s*$/;

// `# note` and `// note` need whitespace on both sides so names such as `C#`
// or `issue#12.md` survive; arrows are never part of a real filename.
const COMMENT = /\s+(?:(?:#|\/\/)(?=\s|$)|<!--|<-+|←|⟵|⇐|-->|→|⟶|⇒).*$/;
// A parenthesised note after a run of spaces: `src/    (all source code)`.
const ALIGNED_NOTE = /\s{2,}\(.*\)\s*$/;

const FOLDER_EMOJI = ["📁", "📂", "🗂"];

const FENCE = /^\s*(```|~~~)/;
const NOISE_LINE = new RegExp(
  "^\\s*(?:" +
    "\\d+\\s+director(?:y|ies)(?:,\\s*\\d+\\s+files?)?" + // tree's summary footer
    "|folder path listing.*|volume serial number.*|no subfolders exist.*" + // tree /F
    ")\\s*$",
  "i",
);

// Characters that may appear in front of a connector to draw guide columns.
const GUIDE_CHARS = " \t\u00a0│┃║|";
// One connector: a corner/tee followed by a horizontal run, e.g. `├──`, `├─`,
// `|--`, `` `-- ``, `+---`, `\---`, or a bare tee in very compact trees.
const CONNECTOR = /(?:[├└┣┗╠╚┝┕┠┖+\\`|][─━═-]+|[├└┣┗╠╚])>?[ \u00a0\t]*/y;
const DRIVE_ROOT = /^(?:[A-Za-z]:)?[\\/.]*$/;
// Windows `tree /F` lists files with guides only, one column deeper than the
// connector their siblings would use.
const GUIDE_WIDTH = 4;

const BULLET = /^\s*[-*+]\s/;
const YAML_KEY_END = /:\s*(\[\])?\s*$/;

/** Python's `str.splitlines()`: every line break, no trailing empty line. */
export function splitLines(text: string): string[] {
  const lines = text.split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/);
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

function stripChars(text: string, chars: string): string {
  let start = 0;
  let end = text.length;
  while (start < end && chars.includes(text[start])) start++;
  while (end > start && chars.includes(text[end - 1])) end--;
  return text.slice(start, end);
}

function stripComment(name: string): string {
  return name.replace(COMMENT, "");
}

/** Drop leading emoji/symbols ("📁 src") and keep a folder hint as `/`. */
function stripDecorations(name: string): string {
  const isFolder = FOLDER_EMOJI.some((icon) => name.startsWith(icon));
  const chars = Array.from(name);
  let index = 0;
  while (index < chars.length && ("\ufe0f\u200d ".includes(chars[index]) || /\p{So}/u.test(chars[index]))) {
    index++;
  }
  if (index === 0) return name;
  let rest = chars.slice(index).join("");
  if (isFolder && rest && !rest.endsWith("/")) rest += "/";
  return rest;
}

function cleanName(name: string, comments = true): string {
  name = name.replace(ERROR_SUFFIX, "");
  if (comments) {
    // a quoted YAML name is taken literally
    name = stripComment(name).replace(ALIGNED_NOTE, "");
  }
  const stripped = name.replace(STATS_SUFFIX, "");
  // Only drop the suffix if it actually looked like stats, never a bare "()".
  if (stripped !== name && stripped.trim()) name = stripped;
  return stripDecorations(name.trim()).trim();
}

function isNoise(name: string): boolean {
  return !name || stripChars(name, " .'\"") === "" || stripChars(name, "'\"") === TRUNCATED_MARK;
}

/** Best-effort file/directory classification for a bare name. */
export function guessIsDir(name: string, hasChildren: boolean): boolean {
  if (name.endsWith("/") || hasChildren) return true;

  const lowered = name.toLowerCase();
  if (KNOWN_DIRS.has(lowered)) return true;
  if (KNOWN_FILES.has(lowered)) return false;
  if (name.slice(1).includes(".")) return false; // a real extension, e.g. main.py or .env.local
  if (name.startsWith(".")) return false;

  // ALL-CAPS names are a strong file convention: LICENSE, AUTHORS, PKG-INFO,
  // CODEOWNERS. Directories are conventionally lowercase.
  const letters = Array.from(name).filter((char) => /\p{L}/u.test(char));
  if (letters.length && letters.every((char) => char !== char.toLowerCase() && char === char.toUpperCase())) {
    return false;
  }

  // Anything left is a bare lowercase word, far more often an empty folder
  // (assets, components) than an extensionless file.
  return true;
}

// --------------------------------------------------------------------------
// Pre-processing
// --------------------------------------------------------------------------

/**
 * Return the useful part of `text`. When it contains a fenced code block (the
 * usual shape of a chat answer) only the first block is kept, so the prose
 * around it does not turn into folders. Footer lines from `tree` go too.
 */
function unwrap(text: string): string {
  let lines = splitLines(text);
  const fences: number[] = [];
  lines.forEach((line, index) => {
    if (FENCE.test(line)) fences.push(index);
  });
  if (fences.length) {
    lines = lines.slice(fences[0] + 1, fences.length > 1 ? fences[1] : lines.length);
  }
  return lines.filter((line) => !NOISE_LINE.test(line)).join("\n");
}

/**
 * Split a tree line into [column, rest, hasConnector]. The column is where
 * the connector starts. Everything in front of it must be guide characters,
 * otherwise the line has no connector at all: that is what keeps names such
 * as `a|--b` or `+page.svelte` intact.
 */
function splitTreeLine(line: string): [number, string, boolean] {
  let index = 0;
  while (index < line.length) {
    CONNECTOR.lastIndex = index;
    const match = CONNECTOR.exec(line);
    if (match) return [index, line.slice(index + match[0].length), true];
    if (GUIDE_CHARS.includes(line[index])) {
      index++;
      continue;
    }
    break;
  }
  return [index, line.slice(index), false];
}

function hasConnector(line: string): boolean {
  return splitTreeLine(line)[2];
}

function pathLike(line: string): boolean {
  let body = line.trim();
  if (body.startsWith("./")) body = body.slice(2);
  body = stripComment(body).trim().replace(/[/\\]+$/, "");
  return body.includes("/") || body.includes("\\");
}

// --------------------------------------------------------------------------
// Detection
// --------------------------------------------------------------------------

export type ParseFormat = Exclude<Format, "ascii">;

export function detectFormat(text: string): ParseFormat {
  const stripped = unwrap(text).trim();
  if (!stripped) throw new ParseError("Nothing to parse.");

  if ("{[".includes(stripped[0])) return "json";

  const lines = splitLines(stripped).filter((line) => line.trim());
  if (lines.some(hasConnector)) return "tree";

  const bullets = lines.filter((line) => BULLET.test(line));
  const flat = lines.every((line) => !/^\s/.test(line));
  if (flat && !bullets.length && lines.some(pathLike)) return "paths";

  if (lines.some((line) => line.includes("**") || line.includes("`"))) return "markdown";
  if (bullets.length) {
    if (lines.some((line) => YAML_KEY_END.test(stripComment(line)))) return "yaml";
    return "markdown";
  }
  if (/:\s*$/.test(stripComment(lines[0]))) return "yaml";
  return "indented";
}

// --------------------------------------------------------------------------
// Per-format line readers -> [depth, name] pairs
// --------------------------------------------------------------------------

type Pair = [number, string];

/** Push `column` onto a stack of columns seen so far and return the depth. */
function nest(columns: number[], column: number): number {
  while (columns.length && column < columns[columns.length - 1]) columns.pop();
  if (!columns.length || column > columns[columns.length - 1]) columns.push(column);
  return columns.length;
}

/**
 * Read box-drawing trees of any guide width. Depth comes from the connector's
 * column compared against a stack of the columns seen so far, so `├──` with
 * four-wide guides, `├─` with three-wide guides and the odd misaligned line
 * all nest the way they look.
 */
function treePairs(lines: string[]): Pair[] {
  const pairs: Pair[] = [];
  let columns: number[] = [];
  for (const line of lines) {
    let [column, rest, connected] = splitTreeLine(line);
    const name = cleanName(rest);
    if (!name) continue; // a guide-only spacer line such as "│"
    if (!connected) {
      if (column === 0) {
        // A bare line at the left edge is a root header. Windows `tree`
        // prints the drive (`C:.`) there, which is no name.
        if (!DRIVE_ROOT.test(name)) pairs.push([0, name]);
        columns = [];
        continue;
      }
      // Windows `tree /F` file line: guides only, one level deeper.
      column = Math.max(0, column - GUIDE_WIDTH);
    }
    pairs.push([nest(columns, column), name]);
  }
  return pairs;
}

/**
 * Read [column, body] then convert columns to depths with a stack, so any
 * consistent indent width works: 2-space markdown, 4-space text and the mixed
 * widths of the YAML dialect all parse the same way.
 *
 * Bodies keep their format markers; each caller strips those first and only
 * then removes stat suffixes, which sit at the end of the *name*.
 */
function indentPairs(lines: string[], strip?: RegExp): Pair[] {
  const pairs: Pair[] = [];
  const columns: number[] = [];
  for (const line of lines) {
    const column = line.length - line.replace(/^[ \t\u00a0]+/, "").length;
    let body = line.trim();
    if (strip) {
      const match = strip.exec(body);
      if (!match) continue;
      body = match[1];
    }
    pairs.push([nest(columns, column) - 1, body]);
  }
  return pairs;
}

const MD_ITEM = /^[-*+]\s+(.*)$/;
const YAML_ITEM = /^(?:-\s+)?(.*)$/;

function plainPairs(lines: string[]): Pair[] {
  return indentPairs(lines).map(([depth, body]) => [depth, cleanName(body)]);
}

function markdownPairs(lines: string[]): Pair[] {
  return indentPairs(lines, MD_ITEM).map(([depth, body]) => [
    depth,
    cleanName(stripChars(stripComment(body).trim(), "*`").trim()),
  ]);
}

function yamlPairs(lines: string[]): Pair[] {
  return indentPairs(lines, YAML_ITEM).map(([depth, body]): Pair => {
    if (body[0] === "'" || body[0] === '"') {
      // A quoted name may legitimately contain `#` or `:`, so only what is
      // inside the quotes counts.
      const close = body.indexOf(body[0], 1);
      if (close !== -1) return [depth, cleanName(body.slice(1, close), false)];
    }
    return [depth, cleanName(stripComment(body).replace(YAML_KEY_END, "").trim())];
  });
}

// --------------------------------------------------------------------------
// Assembly
// --------------------------------------------------------------------------

/**
 * Settle file/folder types, then unwrap a single top-level folder.
 *
 * `slashed` says the text wrote a trailing `/` below its first line (a marked
 * root alone says little). If every entry with children is marked too, the
 * convention is trusted: a bare name such as `gradlew` is a file. Otherwise the
 * types are guessed from the names.
 */
function finish(root: Node, slashed: boolean): Node {
  const nodes = [...root.walk()].filter((node) => node !== root);
  const marked = slashed && nodes.every((node) => node.isDir || !node.children.length);
  for (const node of marked ? [] : nodes) {
    node.isDir = guessIsDir(node.name + (node.isDir ? "/" : ""), node.children.length > 0);
  }
  // A single top-level entry is the real root; several means the text held a
  // fragment, so keep the anonymous wrapper for build() to unpack.
  if (root.children.length === 1 && root.children[0].isDir) return root.children[0];
  return root;
}

function buildFromPairs(rawPairs: Pair[]): Node {
  const pairs = rawPairs.filter(([, name]) => !isNoise(name));
  if (!pairs.length) throw new ParseError("No entries found in the structure.");

  const root = Node.dir("");
  const stack: Node[] = [root];
  const base = pairs[0][0];

  for (const [depth, name] of pairs) {
    const level = Math.max(0, depth - base) + 1;
    while (stack.length > level) stack.pop();
    while (stack.length < level) {
      // Tolerate a skipped level rather than throwing the structure away.
      stack.push(stack[stack.length - 1].add(Node.dir("_")));
    }
    const node = new Node(name.replace(/\/+$/, ""), { isDir: name.endsWith("/") });
    stack.push(stack[stack.length - 1].add(node));
  }

  return finish(root, pairs.slice(1).some(([, name]) => name.endsWith("/")));
}

/** One path per line, as printed by `find`, `git ls-files` or `paths`. */
function buildFromPaths(lines: string[]): Node {
  const root = Node.dir("");
  const index = new Map<string, Node>([["", root]]);
  let slashed = false;

  for (const line of lines) {
    let text = cleanName(line.trim());
    if (!text.includes("/")) text = text.replace(/\\/g, "/");
    if (text === "." || text === "./") continue;
    if (text.startsWith("./")) text = text.slice(2);
    let isDir = text.endsWith("/");
    let parts = text.split("/").filter((part) => part && part !== ".");
    if (parts.length && parts[parts.length - 1] === TRUNCATED_MARK) {
      parts = parts.slice(0, -1);
      isDir = true;
    }
    if (!parts.length) continue;
    slashed ||= isDir;

    let parent = root;
    let key = "";
    parts.forEach((part, position) => {
      key += "/" + part;
      const last = position === parts.length - 1;
      let node = index.get(key);
      if (!node) {
        node = parent.add(new Node(part, { isDir: isDir || !last }));
        index.set(key, node);
      } else if (isDir || !last) {
        node.isDir = true;
      }
      parent = node;
    });
  }

  if (!root.children.length) throw new ParseError("No entries found in the structure.");
  return finish(root, slashed);
}

function fromJson(text: string): Node {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new ParseError(`Invalid JSON: ${(error as Error).message}`);
  }
  try {
    if (Array.isArray(data)) {
      const root = Node.dir("");
      for (const entry of data) root.add(Node.fromData(entry));
      return root;
    }
    if (typeof data !== "object" || data === null) {
      throw new ParseError("JSON must be an object or a list of objects.");
    }
    return Node.fromData(data);
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError((error as Error).message);
  }
}

/** Parse `text` into a Node tree. `format = "auto"` detects the format. */
export function parse(text: string, format: string = "auto"): Node {
  if (!text || !text.trim()) throw new ParseError("Nothing to parse.");

  text = unwrap(text);
  if (!text.trim()) throw new ParseError("Nothing to parse.");

  const requested = (format || "auto").trim().toLowerCase();
  const key: Format = requested === "auto" ? detectFormat(text) : resolveFormat(format);

  if (key === "json") return fromJson(text);

  const lines = splitLines(text).filter((line) => line.trim());
  switch (key) {
    case "paths":
      return buildFromPaths(lines);
    case "tree":
    case "ascii":
      return buildFromPairs(treePairs(lines));
    case "markdown":
      return buildFromPairs(markdownPairs(lines));
    case "yaml":
      return buildFromPairs(yamlPairs(lines));
    case "indented":
      return buildFromPairs(plainPairs(lines));
  }
}
