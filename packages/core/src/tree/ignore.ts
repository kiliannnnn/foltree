/**
 * Gitignore-style pattern matching, the subset that matters here:
 *
 * - blank lines and `#` comments are skipped
 * - `!pattern` re-includes something an earlier pattern excluded
 * - a trailing `/` restricts the pattern to directories
 * - a leading or embedded `/` anchors the pattern to the scan root
 * - a pattern without any `/` matches a basename at any depth
 * - `*`, `?`, `[abc]` and `**` behave as in gitignore
 *
 * Plain names like `.git` or `dist` are matched as whole path segments, so
 * `.git` does not catch `.gitignore` and `dist` does not catch `distribution`.
 */

export const DEFAULT_IGNORE: readonly string[] = [
  ".git",
  ".svn",
  ".hg",
  "node_modules",
  "__pycache__",
  ".venv",
  "venv",
  "dist",
  "build",
  ".vscode",
  ".idea",
  ".env",
  ".env.local",
  "vendor",
  ".DS_Store",
  "*.pyc",
];

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&");
}

/** Translate one gitignore glob into a regex body (no anchors). */
function translate(pattern: string): string {
  let out = "";
  let i = 0;
  const n = pattern.length;
  while (i < n) {
    const char = pattern[i++];
    if (char === "*") {
      if (pattern[i] === "*") {
        i++;
        if (pattern[i] === "/") {
          i++;
          out += "(?:.*/)?"; // `**/` spans zero or more directories
        } else {
          out += ".*";
        }
      } else {
        out += "[^/]*";
      }
    } else if (char === "?") {
      out += "[^/]";
    } else if (char === "[") {
      let end = i;
      if (pattern[end] === "!") end++;
      if (pattern[end] === "]") end++;
      while (end < n && pattern[end] !== "]") end++;
      if (end >= n) {
        out += "\\[";
      } else {
        let body = pattern.slice(i, end).replace(/\\/g, "\\\\").replace(/\]/g, "\\]");
        if (body.startsWith("!")) body = "^" + body.slice(1);
        out += "[" + body + "]";
        i = end + 1;
      }
    } else if (char === "\\") {
      out += escapeRegex(i < n ? pattern[i++] : "\\");
    } else {
      out += escapeRegex(char);
    }
  }
  return out;
}

class Rule {
  readonly source: string;
  readonly negated: boolean;
  readonly dirOnly: boolean;
  private readonly selfRe: RegExp;
  private readonly descendantRe: RegExp;

  constructor(pattern: string) {
    this.source = pattern;
    this.negated = pattern.startsWith("!");
    if (this.negated) pattern = pattern.slice(1);

    this.dirOnly = pattern.endsWith("/");
    if (this.dirOnly) pattern = pattern.slice(0, -1);

    // A `/` anywhere but the very end anchors the pattern to the root.
    const anchored = pattern.includes("/");
    pattern = pattern.replace(/^\/+/, "");

    const body = (anchored ? "" : "(?:.*/)?") + translate(pattern);
    this.selfRe = new RegExp("^" + body + "$");
    // Anything below a matched directory is ignored too, so rules are still
    // correct when a caller checks a deep path directly.
    this.descendantRe = new RegExp("^" + body + "/.*$");
  }

  matches(relPath: string, isDir: boolean): boolean {
    // Only a directory can have descendants, so `dirOnly` is satisfied.
    if (this.descendantRe.test(relPath)) return true;
    if (this.dirOnly && !isDir) return false;
    return this.selfRe.test(relPath);
  }
}

/** An ordered set of gitignore-style rules. Later rules win. */
export class IgnoreRules {
  readonly rules: Rule[] = [];

  constructor(patterns: Iterable<string> = []) {
    this.addMany(patterns);
  }

  static fromText(text: string): IgnoreRules {
    return new IgnoreRules(text.split(/\r?\n/));
  }

  get size(): number {
    return this.rules.length;
  }

  get patterns(): string[] {
    return this.rules.map((rule) => rule.source);
  }

  addMany(patterns: Iterable<string>): this {
    for (const raw of patterns) this.add(raw);
    return this;
  }

  add(raw: string): this {
    const line = raw.trimEnd();
    if (!line || line.trimStart().startsWith("#")) return this;
    this.rules.push(new Rule(line.trim()));
    return this;
  }

  /** True when `relPath` (relative, `/` separators) should be ignored. */
  match(relPath: string, isDir = false): boolean {
    const path = relPath.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
    if (!path) return false;
    let ignored = false;
    for (const rule of this.rules) {
      if (rule.matches(path, isDir)) ignored = !rule.negated;
    }
    return ignored;
  }
}
