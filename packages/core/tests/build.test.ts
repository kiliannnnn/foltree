import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from 'bun:test';
import { build, scan } from "../src/node/index.ts";
import { plan } from "../src/tree/build.ts";
import { IgnoreRules } from "../src/tree/ignore.ts";
import { Node } from "../src/tree/node.ts";
import { parse } from "../src/tree/parse.ts";
import { render } from "../src/tree/render.ts";
import { MemoryTarget } from "../src/tree/zip.ts";
import { makeTree, tempDir } from "./helpers.ts";

const isFile = (p: string) => existsSync(p) && statSync(p).isFile();
const isDir = (p: string) => existsSync(p) && statSync(p).isDirectory();

describe("build", () => {
  it("creates files and directories", async () => {
    const dest = tempDir();
    await build(parse("project/\n├── src/\n│   └── main.py\n└── README.md\n"), dest);
    expect(isDir(path.join(dest, "project", "src"))).toBe(true);
    expect(isFile(path.join(dest, "project", "src", "main.py"))).toBe(true);
    expect(isFile(path.join(dest, "project", "README.md"))).toBe(true);
  });

  it("creates empty directories as directories", async () => {
    const dest = tempDir();
    await build(parse("p/\n└── assets/\n"), dest);
    expect(isDir(path.join(dest, "p", "assets"))).toBe(true);
  });

  it("creates extensionless files as files", async () => {
    const dest = tempDir();
    await build(parse("p/\n├── LICENSE\n└── Dockerfile\n"), dest);
    expect(isFile(path.join(dest, "p", "LICENSE"))).toBe(true);
    expect(isFile(path.join(dest, "p", "Dockerfile"))).toBe(true);
  });

  it("never writes outside the destination", async () => {
    const dest = tempDir();
    const created = await build(parse("p/\n└── ../../escaped.txt\n"), dest);
    for (const p of created) expect(p.startsWith(dest)).toBe(true);
    expect(existsSync(path.join(path.dirname(dest), "escaped.txt"))).toBe(false);
  });

  it("neutralises absolute paths", async () => {
    const dest = tempDir();
    const created = await build(Node.dir("p", [Node.file("/etc/passwd")]), dest);
    for (const p of created) expect(p.startsWith(dest)).toBe(true);
  });

  it("leaves existing files alone", async () => {
    const dest = tempDir();
    makeTree(dest, { p: { "keep.txt": "important" } });
    await build(parse("p/\n└── keep.txt\n"), dest);
    expect(readFileSync(path.join(dest, "p", "keep.txt"), "utf8")).toBe("important");
  });

  it("empties existing files with overwrite", async () => {
    const dest = tempDir();
    makeTree(dest, { p: { "keep.txt": "important" } });
    await build(parse("p/\n└── keep.txt\n"), dest, { overwrite: true });
    expect(readFileSync(path.join(dest, "p", "keep.txt"), "utf8")).toBe("");
  });

  it("touches nothing on a dry run", async () => {
    const dest = tempDir();
    const paths = await build(parse("p/\n└── a.txt\n"), dest, { dryRun: true });
    expect(paths.length).toBeGreaterThan(0);
    expect(existsSync(path.join(dest, "p"))).toBe(false);
  });

  it("creates exactly what plan() lists", async () => {
    const dest = tempDir();
    const tree = parse("p/\n├── src/\n│   └── a.py\n└── b.txt\n");
    const planned = plan(tree).map((entry) => path.join(dest, ...entry.path.split("/")));
    expect(await build(tree, dest)).toEqual(planned);
  });

  it("applies ignore rules", async () => {
    const dest = tempDir();
    await build(parse("p/\n├── keep.py\n└── skip.log\n"), dest, { rules: new IgnoreRules(["*.log"]) });
    expect(existsSync(path.join(dest, "p", "keep.py"))).toBe(true);
    expect(existsSync(path.join(dest, "p", "skip.log"))).toBe(false);
  });

  it("builds a fragment directly into the destination", async () => {
    const dest = tempDir();
    await build(parse("a.txt\nb.txt\n"), dest);
    expect(isFile(path.join(dest, "a.txt"))).toBe(true);
    expect(isFile(path.join(dest, "b.txt"))).toBe(true);
  });

  it("sanitises reserved and unsafe names", () => {
    const tree = Node.dir("p", [Node.file("con.txt"), Node.file('a<b>:c"d|e?f*.md'), Node.file("trailing. ")]);
    expect(plan(tree).map((entry) => entry.path)).toEqual(["p", "p/_con.txt", "p/a_b__c_d_e_f_.md", "p/trailing"]);
  });
});

describe("full cycle", () => {
  it.each(["indented", "tree", "ascii", "markdown", "json", "yaml", "paths"])(
    "scan, render as %s, parse and build reproduces the structure",
    async (format) => {
      const source = tempDir("foltree-src-");
      makeTree(source, {
        src: { "main.py": "x", components: { "Button.tsx": "x" } },
        assets: {},
        LICENSE: "x",
        "README.md": "x",
      });
      mkdirSync(path.join(source, "assets"), { recursive: true });
      const original = await scan(source);

      const dest = tempDir(`foltree-${format}-`);
      await build(parse(render(original, format), format), dest);
      const rebuilt = await scan(path.join(dest, original.name));
      expect(render(rebuilt, "tree")).toBe(render(original, "tree"));
    },
  );
});

describe("MemoryTarget", () => {
  it("collects a build and keeps the existing-file rule", async () => {
    const { build: buildInto } = await import("../src/tree/build.ts");
    const target = new MemoryTarget();
    await target.writeFile("p/keep.txt", "important");
    await buildInto(parse("p/\n├── keep.txt\n└── src/\n    └── a.ts\n"), target);
    expect([...target.entries.keys()].sort()).toEqual(["p", "p/keep.txt", "p/src", "p/src/a.ts"]);
    expect(new TextDecoder().decode(target.entries.get("p/keep.txt")!.data)).toBe("important");
  });

  it("packs a zip whose central directory lists every entry", async () => {
    const { build: buildInto } = await import("../src/tree/build.ts");
    const target = new MemoryTarget();
    await buildInto(parse("p/\n└── src/\n    └── a.ts\n"), target);
    const zip = target.toZip(new Date(2026, 0, 1));
    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    const end = zip.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(3);

    let offset = view.getUint32(end + 16, true);
    const listed: string[] = [];
    for (let i = 0; i < 3; i++) {
      expect(view.getUint32(offset, true)).toBe(0x02014b50);
      const length = view.getUint16(offset + 28, true);
      listed.push(new TextDecoder().decode(zip.slice(offset + 46, offset + 46 + length)));
      offset += 46 + length;
    }
    expect(listed).toEqual(["p/", "p/src/", "p/src/a.ts"]);
  });
});

describe("writeReadme", () => {
  it("writes inside the structure's folder", async () => {
    const { writeReadme } = await import("../src/node/index.ts");
    const dest = tempDir();
    const tree = parse("app/\n└── main.py\n");
    await build(tree, dest);
    await writeReadme(tree, dest);
    expect(readFileSync(path.join(dest, "app", "README.md"), "utf8")).toContain("└── main.py");
  });

  it("keeps an existing README", async () => {
    const { writeReadme } = await import("../src/node/index.ts");
    const dest = tempDir();
    writeFileSync(path.join(dest, "README.md"), "my real readme\n");
    expect(await writeReadme(parse("a.txt\nb.txt\n"), dest)).toBeNull();
    expect(readFileSync(path.join(dest, "README.md"), "utf8")).toBe("my real readme\n");
  });
});
