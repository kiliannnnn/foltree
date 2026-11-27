import { describe, expect, it } from 'bun:test';
import { Node } from "../src/tree/node.ts";
import { ParseError, detectFormat, parse } from "../src/tree/parse.ts";
import { FORMATS, render } from "../src/tree/render.ts";
import { sampleTree } from "./helpers.ts";

const TEXT_FORMATS = ["indented", "tree", "ascii", "markdown", "json", "yaml", "paths"];

function expectSame(actual: Node, expected: Node) {
  expect(actual.equals(expected), JSON.stringify(actual.toData(), null, 1)).toBe(true);
}

describe("round trips", () => {
  it.each(TEXT_FORMATS)("%s round-trips", (format) => {
    const original = sampleTree();
    expectSame(parse(render(original, format), format), original);
  });

  it.each(TEXT_FORMATS)("%s is auto-detected", (format) => {
    const original = sampleTree();
    const text = render(original, format);
    expect(detectFormat(text)).toBe(format === "ascii" ? "tree" : format);
    expectSame(parse(text, "auto"), original);
  });

  it.each(TEXT_FORMATS)("%s round-trips with stats", (format) => {
    const original = sampleTree();
    for (const node of original.walk()) if (!node.isDir) node.size = 1234;
    expectSame(parse(render(original, format, true), format), original);
  });

  it("covers every registered format", () => {
    expect(new Set(FORMATS)).toEqual(new Set(TEXT_FORMATS));
  });
});

describe("render shape", () => {
  it("uses the last connector for the final entry", () => {
    const text = render(sampleTree(), "tree");
    const lines = text.split("\n");
    expect(lines[0]).toBe("project/");
    expect(lines[lines.length - 1].startsWith("└── ")).toBe(true);
    expect(text).toContain("│   ");
  });

  it("keeps a trailing slash on directories", () => {
    const text = render(sampleTree(), "tree");
    expect(text).toContain("assets/");
    expect(text).toContain("src/");
    expect(text).not.toContain("README.md/");
  });

  it("nests the indented format", () => {
    const text = render(sampleTree(), "indented");
    expect(text).toContain("project/");
    expect(text).toContain("    src/");
    expect(text).toContain("        main.py");
  });

  it("keeps the ASCII format ASCII", () => {
    expect(/^[\x00-\x7f]*$/.test(render(sampleTree(), "ascii"))).toBe(true);
  });

  it("renders stats only when asked", () => {
    const root = Node.dir("p", [Node.file("a.txt", 2048)]);
    expect(render(root, "tree", true)).toContain("2.0 KB");
    expect(render(root, "tree", false)).not.toContain("2.0 KB");
  });
});

describe("parse edge cases", () => {
  it("treats extensionless names as files", () => {
    const tree = parse("project/\n├── LICENSE\n├── Dockerfile\n└── Makefile\n");
    expect(tree.children.every((child) => !child.isDir)).toBe(true);
  });

  it("treats ALL-CAPS names as files", () => {
    const tree = parse("p/\n├── PKG-INFO\n├── AUTHORS\n└── CODEOWNERS\n");
    expect(tree.children.every((child) => !child.isDir)).toBe(true);
  });

  it("treats bare lowercase names as directories", () => {
    const tree = parse("p/\n├── assets\n└── components\n");
    expect(tree.children.every((child) => child.isDir)).toBe(true);
  });

  it("keeps dot-directories as directories", () => {
    const tree = parse("p/\n└── .github/\n    └── workflows/\n        └── ci.yml\n");
    const github = tree.children[0];
    expect(github.isDir).toBe(true);
    expect(github.children[0].isDir).toBe(true);
    expect(github.children[0].children[0].isDir).toBe(false);
  });

  it("treats dotfiles as files", () => {
    const tree = parse("p/\n├── .gitignore\n└── .env.local\n");
    expect(tree.children.some((child) => child.isDir)).toBe(false);
  });

  it("makes anything with children a directory", () => {
    expect(parse("p/\n└── weird.name\n    └── inside.txt\n").children[0].isDir).toBe(true);
  });

  it("keeps depth after a closing branch", () => {
    const tree = parse("root/\n├── a/\n│   └── deep.txt\n└── b/\n    └── other.txt\n");
    expect(tree.children.map((c) => c.name)).toEqual(["a", "b"]);
    expect(tree.children[0].children.map((c) => c.name)).toEqual(["deep.txt"]);
    expect(tree.children[1].children.map((c) => c.name)).toEqual(["other.txt"]);
  });

  it("wraps a fragment without a single root", () => {
    const tree = parse("a.txt\nb.txt\n");
    expect(tree.name).toBe("");
    expect(tree.children.map((c) => c.name)).toEqual(["a.txt", "b.txt"]);
  });

  it("drops truncation markers", () => {
    const tree = parse("root/\n├── a/\n│   └── ...\n└── b.txt\n");
    expect(tree.children.map((c) => c.name)).toEqual(["a", "b.txt"]);
    expect(tree.children[0].children).toEqual([]);
  });

  it("parses ASCII trees", () => {
    const tree = parse("root/\n|-- a/\n|   `-- x.txt\n`-- b.txt\n");
    expect(tree.children.map((c) => c.name)).toEqual(["a", "b.txt"]);
    expect(tree.children[0].children.map((c) => c.name)).toEqual(["x.txt"]);
  });

  it("accepts two-space indentation", () => {
    const tree = parse("root/\n  src/\n    main.py\n  README.md\n", "indented");
    expect(tree.children.map((c) => c.name)).toEqual(["src", "README.md"]);
    expect(tree.children[0].children.map((c) => c.name)).toEqual(["main.py"]);
  });

  it("ignores blank lines", () => {
    expect(parse("root/\n\n├── a.txt\n\n└── b.txt\n").children.map((c) => c.name)).toEqual(["a.txt", "b.txt"]);
  });

  it("refuses empty input", () => {
    expect(() => parse("   \n\n")).toThrow(ParseError);
  });
});
