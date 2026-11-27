import { describe, expect, it } from 'bun:test';
import { IgnoreRules } from "../src/tree/ignore.ts";

describe("IgnoreRules", () => {
  it("matches a plain name as a whole segment only", () => {
    const rules = new IgnoreRules([".git", "dist"]);
    expect(rules.match(".git", true)).toBe(true);
    expect(rules.match("src/.git", true)).toBe(true);
    expect(rules.match("dist", true)).toBe(true);
    expect(rules.match(".gitignore")).toBe(false);
    expect(rules.match("distribution", true)).toBe(false);
  });

  it("ignores descendants of an ignored directory", () => {
    const rules = new IgnoreRules(["node_modules"]);
    expect(rules.match("node_modules/react/index.js")).toBe(true);
    expect(rules.match("app/node_modules/react/index.js")).toBe(true);
  });

  it("supports globs", () => {
    const rules = new IgnoreRules(["*.pyc", "test_*.py"]);
    expect(rules.match("main.pyc")).toBe(true);
    expect(rules.match("pkg/sub/main.pyc")).toBe(true);
    expect(rules.match("test_thing.py")).toBe(true);
    expect(rules.match("main.py")).toBe(false);
  });

  it("anchors patterns with a slash", () => {
    const rules = new IgnoreRules(["/build"]);
    expect(rules.match("build", true)).toBe(true);
    expect(rules.match("src/build", true)).toBe(false);
  });

  it("restricts trailing-slash patterns to directories", () => {
    const rules = new IgnoreRules(["build/"]);
    expect(rules.match("build", true)).toBe(true);
    expect(rules.match("build", false)).toBe(false);
    expect(rules.match("build/out.js")).toBe(true);
  });

  it("re-includes with negation", () => {
    const rules = new IgnoreRules(["*.log", "!keep.log"]);
    expect(rules.match("debug.log")).toBe(true);
    expect(rules.match("keep.log")).toBe(false);
  });

  it("skips comments and blank lines", () => {
    const rules = new IgnoreRules(["# a comment", "", "   ", "dist"]);
    expect(rules.size).toBe(1);
    expect(rules.match("dist", true)).toBe(true);
  });

  it("supports a double star", () => {
    const rules = new IgnoreRules(["**/tmp"]);
    expect(rules.match("tmp", true)).toBe(true);
    expect(rules.match("a/b/tmp", true)).toBe(true);
  });

  it("supports character classes", () => {
    const rules = new IgnoreRules(["file[0-9].txt", "log[!a].txt"]);
    expect(rules.match("file3.txt")).toBe(true);
    expect(rules.match("filex.txt")).toBe(false);
    expect(rules.match("logb.txt")).toBe(true);
    expect(rules.match("loga.txt")).toBe(false);
  });

  it("matches nothing when empty", () => {
    expect(new IgnoreRules().match("anything")).toBe(false);
  });
});
