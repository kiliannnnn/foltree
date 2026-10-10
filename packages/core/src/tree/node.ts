/** The tree model shared by every scanner, renderer and parser. */

export interface NodeData {
  name: string;
  type: "dir" | "file";
  size?: number;
  truncated?: boolean;
  error?: string;
  children?: NodeData[];
}

export interface NodeInit {
  isDir?: boolean;
  size?: number | null;
  truncated?: boolean;
  error?: string | null;
}

/**
 * A single file or directory in a structure tree.
 *
 * `size` is the byte size for files. It stays null when sizes were not
 * collected (parsed text usually has no size information).
 */
export class Node {
  name: string;
  isDir: boolean;
  children: Node[] = [];
  size: number | null;
  truncated: boolean;
  error: string | null;

  constructor(name: string, init: NodeInit = {}) {
    this.name = name;
    this.isDir = init.isDir ?? false;
    this.size = init.size ?? null;
    this.truncated = init.truncated ?? false;
    this.error = init.error ?? null;
  }

  static dir(name: string, children: Node[] = []): Node {
    const node = new Node(name, { isDir: true });
    for (const child of children) node.add(child);
    return node;
  }

  static file(name: string, size: number | null = null): Node {
    return new Node(name, { size });
  }

  add(child: Node): Node {
    this.children.push(child);
    return child;
  }

  /** Depth-first iteration including this node. */
  *walk(): Generator<Node> {
    yield this;
    for (const child of this.children) yield* child.walk();
  }

  /** Sort in place: directories first, then files, each case-insensitive. */
  sort(): void {
    this.children.sort(compareNodes);
    for (const child of this.children) child.sort();
  }

  get fileCount(): number {
    let count = 0;
    for (const node of this.walk()) if (!node.isDir) count++;
    return count;
  }

  get dirCount(): number {
    let count = 0;
    for (const node of this.walk()) if (node.isDir) count++;
    // A directory does not count itself.
    return this.isDir ? count - 1 : count;
  }

  get totalSize(): number {
    let total = 0;
    for (const node of this.walk()) if (!node.isDir) total += node.size ?? 0;
    return total;
  }

  toData(): NodeData {
    const data: NodeData = { name: this.name, type: this.isDir ? "dir" : "file" };
    if (this.size !== null) data.size = this.size;
    if (this.truncated) data.truncated = true;
    if (this.error) data.error = this.error;
    if (this.isDir) data.children = this.children.map((child) => child.toData());
    return data;
  }

  /** Throws a TypeError when `data` is not an object carrying a `name`. */
  static fromData(data: unknown): Node {
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      throw new TypeError('Every JSON entry must be an object with a "name".');
    }
    const record = data as Record<string, unknown>;
    if (!("name" in record) || record.name === null || record.name === undefined) {
      throw new TypeError("Missing key in JSON structure: 'name'");
    }
    const node = new Node(String(record.name), {
      isDir: (record.type ?? "file") === "dir",
      size: typeof record.size === "number" ? record.size : null,
      truncated: Boolean(record.truncated),
      error: typeof record.error === "string" ? record.error : null,
    });
    const children = record.children;
    if (Array.isArray(children)) {
      for (const child of children) node.add(Node.fromData(child));
    }
    return node;
  }

  /**
   * Structural equality, ignoring size/error bookkeeping: what matters for a
   * round trip is that names, types and nesting survive.
   */
  equals(other: Node): boolean {
    return (
      this.name === other.name &&
      this.isDir === other.isDir &&
      this.children.length === other.children.length &&
      this.children.every((child, index) => child.equals(other.children[index]))
    );
  }
}

function compareNodes(a: Node, b: Node): number {
  if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
  const lowerA = a.name.toLowerCase();
  const lowerB = b.name.toLowerCase();
  if (lowerA !== lowerB) return lowerA < lowerB ? -1 : 1;
  if (a.name === b.name) return 0;
  return a.name < b.name ? -1 : 1;
}
