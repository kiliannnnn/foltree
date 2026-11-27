import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { main } from "../src/cli.ts";

let tmp: string;
beforeEach(() => {
  tmp = mkdtempSync(path.join(tmpdir(), "foltree-cli-"));
});
afterEach(() => rmSync(tmp, { recursive: true, force: true }));

async function run(argv: string[], stdin: string | null = null) {
  let out = "";
  let err = "";
  const code = await main(argv, {
    stdout: (text) => (out += text),
    stderr: (text) => (err += text),
    readStdin: async () => stdin,
  });
  return { code, out, err };
}

function write(name: string, text: string): string {
  const file = path.join(tmp, name);
  writeFileSync(file, text);
  return file;
}

const isFile = (p: string) => existsSync(p) && statSync(p).isFile();
const isDir = (p: string) => existsSync(p) && statSync(p).isDirectory();

describe("scan", () => {
  it("accepts format aliases", async () => {
    mkdirSync(path.join(tmp, "proj", "src"), { recursive: true });
    const { code, out } = await run(["scan", path.join(tmp, "proj"), "-f", "md"]);
    expect(code).toBe(0);
    expect(out).toContain("**src/**");
  });

  it("treats an unknown format as a usage error", async () => {
    const { code, err } = await run(["scan", tmp, "-f", "nope"]);
    expect(code).toBe(2);
    expect(err).toContain("Unknown format");
  });

  it("applies the default ignore list and extra patterns", async () => {
    mkdirSync(path.join(tmp, "p", "node_modules", "x"), { recursive: true });
    write("p/keep.ts", "");
    write("p/skip.log", "");
    const { out } = await run(["scan", path.join(tmp, "p"), "-i", "*.log"]);
    expect(out).toBe("p/\n└── keep.ts\n");
  });

  it("prints a summary to stderr", async () => {
    write("a.txt", "12345");
    const { out, err } = await run(["scan", tmp, "--summary", "-s"]);
    expect(out).toContain("a.txt (5 B)");
    expect(err).toBe("0 directories, 1 files, 5 B\n");
  });

  it("reports a missing folder", async () => {
    const { code, err } = await run(["scan", path.join(tmp, "nope")]);
    expect(code).toBe(1);
    expect(err).toContain("Not a directory");
  });
});

describe("build", () => {
  it("still builds entries from the default ignore list", async () => {
    const source = write("s.txt", "app/\n├── .env\n├── build/\n└── vendor/\n");
    const outDir = path.join(tmp, "out");
    const { code } = await run(["build", "-i", source, "-o", outDir]);
    expect(code).toBe(0);
    expect(isFile(path.join(outDir, "app", ".env"))).toBe(true);
    expect(isDir(path.join(outDir, "app", "build"))).toBe(true);
    expect(isDir(path.join(outDir, "app", "vendor"))).toBe(true);
  });

  it("applies explicit ignore patterns", async () => {
    const source = write("s.txt", "app/\n├── keep.py\n└── skip.log\n");
    const outDir = path.join(tmp, "out");
    await run(["build", "-i", source, "-o", outDir, "--ignore", "*.log"]);
    expect(existsSync(path.join(outDir, "app", "keep.py"))).toBe(true);
    expect(existsSync(path.join(outDir, "app", "skip.log"))).toBe(false);
  });

  it("builds a chat answer from stdin", async () => {
    const outDir = path.join(tmp, "out");
    const text = "Here you go:\n```\nweb/\n├── index.html  # page\n└── css/\n```\nEnjoy!\n";
    const { code } = await run(["build", "-o", outDir], text);
    expect(code).toBe(0);
    expect(isFile(path.join(outDir, "web", "index.html"))).toBe(true);
    expect(isDir(path.join(outDir, "web", "css"))).toBe(true);
  });

  it("asks for input when stdin is a terminal", async () => {
    const { code, err } = await run(["build", "-o", path.join(tmp, "out")], null);
    expect(code).toBe(2);
    expect(err).toContain("--input");
  });

  it("puts the README inside the new folder", async () => {
    const source = write("s.txt", "app/\n└── main.py\n");
    const outDir = path.join(tmp, "out");
    await run(["build", "-i", source, "-o", outDir, "--readme"]);
    expect(readFileSync(path.join(outDir, "app", "README.md"), "utf8")).toContain("└── main.py");
  });

  it("never replaces an existing README", async () => {
    const source = write("s.txt", "a.txt\nb.txt\n");
    const outDir = path.join(tmp, "out");
    mkdirSync(outDir);
    writeFileSync(path.join(outDir, "README.md"), "my real readme\n");
    const { code, err } = await run(["build", "-i", source, "-o", outDir, "--readme"]);
    expect(code).toBe(0);
    expect(err).toContain("Kept the existing README.md");
    expect(readFileSync(path.join(outDir, "README.md"), "utf8")).toBe("my real readme\n");
  });

  it("lists entries on a dry run without creating them", async () => {
    const source = write("s.txt", "app/\n└── main.py\n");
    const outDir = path.join(tmp, "out");
    const { out, err } = await run(["build", "-i", source, "-o", outDir, "--dry-run"]);
    expect(out.trim().split("\n")).toEqual([path.join(outDir, "app"), path.join(outDir, "app", "main.py")]);
    expect(err).toContain("2 entries would be created");
    expect(existsSync(outDir)).toBe(false);
  });
});

describe("top level", () => {
  it("prints help with no command", async () => {
    const { code, out } = await run([]);
    expect(code).toBe(0);
    expect(out).toContain("foltree scan");
  });

  it("rejects an unknown command", async () => {
    expect((await run(["frobnicate"])).code).toBe(2);
  });
});
