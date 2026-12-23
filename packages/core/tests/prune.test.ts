import { describe, expect, test } from "bun:test";
import { Node, prune } from "../src/index.js";

const tree = () => Node.dir("app", [Node.dir("src", [Node.file("main.ts", 10), Node.file("a.ts", 5)]), Node.file("README.md")]);

describe("prune", () => {
  test("returns the same tree when nothing is hidden", () => {
    const root = tree();
    expect(prune(root, new Set())).toBe(root);
  });

  test("leaves out hidden files and whole folders, without touching the original", () => {
    const root = tree();
    const pruned = prune(root, new Set(["src/a.ts", "README.md"]));
    expect(pruned.equals(Node.dir("app", [Node.dir("src", [Node.file("main.ts")])]))).toBe(true);
    expect(pruned.totalSize).toBe(10);
    expect(root.fileCount).toBe(3);
    expect(prune(root, new Set(["src"])).fileCount).toBe(1);
  });
});
