import { symlinkSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from 'bun:test';
import { scan } from "../src/node/index.ts";
import { IgnoreRules } from "../src/tree/ignore.ts";
import { ScanError } from "../src/tree/scan.ts";
import { makeTree, tempDir } from "./helpers.ts";

const allNames = (tree: { walk(): Iterable<{ name: string }> }) => [...tree.walk()].map((node) => node.name);

describe("scan", () => {
  it("reads a basic structure", async () => {
    const root = tempDir();
    makeTree(root, { src: { "main.py": "x", "util.py": "y" }, "README.md": "hi" });
    const tree = await scan(root);
    expect(tree.isDir).toBe(true);
    expect(tree.children.map((c) => c.name)).toEqual(["src", "README.md"]);
    expect(tree.children[0].children.map((c) => c.name)).toEqual(["main.py", "util.py"]);
  });

  it("sorts directories before files", async () => {
    const root = tempDir();
    makeTree(root, { zeta: { a: "" }, "alpha.txt": "" });
    expect((await scan(root)).children.map((c) => c.name)).toEqual(["zeta", "alpha.txt"]);
  });

  it("prunes the children of an ignored directory", async () => {
    const root = tempDir();
    makeTree(root, { node_modules: { react: { "index.js": "" } }, "app.js": "" });
    const names = allNames(await scan(root, { rules: new IgnoreRules(["node_modules"]) }));
    expect(names).not.toContain("node_modules");
    expect(names).not.toContain("index.js");
    expect(names).toContain("app.js");
  });

  it("applies .gitignore only when asked", async () => {
    const root = tempDir();
    makeTree(root, { ".gitignore": "secret/\n", secret: { "key.txt": "" } });
    expect(allNames(await scan(root, { gitignore: true }))).not.toContain("secret");
    expect(allNames(await scan(root, { gitignore: false }))).toContain("secret");
  });

  it("truncates at the depth limit and marks it", async () => {
    const root = tempDir();
    makeTree(root, { a: { b: { c: { "deep.txt": "" } } } });
    const first = (await scan(root, { maxDepth: 2 })).children[0];
    expect(first.name).toBe("a");
    expect(first.children.map((c) => c.name)).toEqual(["b"]);
    expect(first.children[0].children).toEqual([]);
    expect(first.children[0].truncated).toBe(true);
  });

  it("lists direct children only at depth one", async () => {
    const root = tempDir();
    makeTree(root, { a: { "b.txt": "" }, "c.txt": "" });
    const tree = await scan(root, { maxDepth: 1 });
    expect(tree.children.map((c) => c.name)).toEqual(["a", "c.txt"]);
    expect(tree.children[0].children).toEqual([]);
  });

  it("collects and sums sizes", async () => {
    const root = tempDir();
    makeTree(root, { a: { "x.txt": "12345" }, "y.txt": "123" });
    const tree = await scan(root, { sizes: true });
    expect(tree.totalSize).toBe(8);
    expect(tree.fileCount).toBe(2);
    expect(tree.dirCount).toBe(1);
  });

  it("leaves sizes out by default", async () => {
    const root = tempDir();
    makeTree(root, { "x.txt": "12345" });
    expect((await scan(root)).children[0].size).toBeNull();
  });

  it("refuses a missing directory", async () => {
    await expect(scan(path.join(tempDir(), "nope"))).rejects.toThrow(ScanError);
  });

  it("refuses a file", async () => {
    const root = tempDir();
    makeTree(root, { "a.txt": "" });
    await expect(scan(path.join(root, "a.txt"))).rejects.toThrow(ScanError);
  });

  it("stops at a symlink loop", async () => {
    const root = tempDir();
    makeTree(root, { a: { "b.txt": "" } });
    try {
      symlinkSync(root, path.join(root, "a", "loop"));
    } catch {
      return; // symlinks unsupported here
    }
    const tree = await scan(root, { followSymlinks: true });
    const loop = tree.children[0].children.find((c) => c.name === "loop");
    expect(loop?.error).toBe("symlink loop");
  });
});
