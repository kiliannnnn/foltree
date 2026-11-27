import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach } from 'bun:test';
import { Node } from "../src/tree/node.ts";

/** A temporary directory removed after the current test. */
export function tempDir(prefix = "foltree-"): string {
  const dir = mkdtempSync(path.join(tmpdir(), prefix));
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

export type Spec = { [name: string]: Spec | string };

/** Create files and folders: `{ "dir": { "file.txt": "contents" } }`. */
export function makeTree(root: string, spec: Spec): void {
  for (const [name, value] of Object.entries(spec)) {
    const target = path.join(root, name);
    if (typeof value === "string") {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, value);
    } else {
      mkdirSync(target, { recursive: true });
      makeTree(target, value);
    }
  }
}

/** One path per entry, folders with a trailing `/`. */
export function names(tree: Node): string[] {
  const out: string[] = [];
  const walk = (node: Node, prefix: string) => {
    for (const child of node.children) {
      out.push(prefix + child.name + (child.isDir ? "/" : ""));
      if (child.isDir) walk(child, prefix + child.name + "/");
    }
  };
  walk(tree, tree.name ? tree.name + "/" : "");
  return out;
}

export function sampleTree(): Node {
  return Node.dir("project", [
    Node.dir("src", [Node.file("main.py"), Node.file("utils.py"), Node.dir("components", [Node.file("Button.tsx")])]),
    Node.dir(".github", [Node.dir("workflows", [Node.file("ci.yml")])]),
    Node.dir("assets"), // empty directory
    Node.file("Dockerfile"),
    Node.file("LICENSE"),
    Node.file("README.md"),
  ]);
}
