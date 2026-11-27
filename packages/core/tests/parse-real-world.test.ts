// Structures as people actually paste them: from chat answers, the `tree`
// command, Windows, `find`, `git ls-files`, hand-written READMEs.

import { describe, expect, it } from 'bun:test';
import { Node } from "../src/tree/node.ts";
import { ParseError, detectFormat, parse } from "../src/tree/parse.ts";
import { render } from "../src/tree/render.ts";
import { summarize } from "../src/tree/summary.ts";
import { names } from "./helpers.ts";

describe("real-world input", () => {
  it("drops trailing comments", () => {
    const tree = parse(
      "app/\n├── src/\n│   ├── index.ts        # entry point\n│   └── utils/          // helpers\n" +
        "├── package.json  <- deps\n└── README.md      ← docs\n",
    );
    expect(names(tree)).toEqual(["app/src/", "app/src/index.ts", "app/src/utils/", "app/package.json", "app/README.md"]);
  });

  it("keeps a hash inside a name", () => {
    expect(names(parse("notes/\n├── C#/\n└── issue#12.md\n"))).toEqual(["notes/C#/", "notes/issue#12.md"]);
  });

  it("reads short connectors and three-wide guides", () => {
    const tree = parse("p/\n├─ src/\n│  ├─ main.rs\n│  └─ lib/\n│     └─ a.rs\n└─ Cargo.toml\n");
    expect(names(tree)).toEqual(["p/src/", "p/src/main.rs", "p/src/lib/", "p/src/lib/a.rs", "p/Cargo.toml"]);
  });

  it("reads only the code block of a chat answer", () => {
    const text =
      "Sure! Here's a structure for your shop:\n\n" +
      "```text\nshop/\n├── api/\n│   └── main.py\n└── web/\n    └── index.html\n```\n\n" +
      "Let me know if you need anything else.\n";
    expect(names(parse(text))).toEqual(["shop/api/", "shop/api/main.py", "shop/web/", "shop/web/index.html"]);
  });

  it("reads GNU tree output with its footer and non-breaking spaces", () => {
    const text =
      "project\n├── src\n│\u00a0\u00a0 ├── a.py\n│\u00a0\u00a0 └── b\n" +
      "│\u00a0\u00a0     └── c.py\n└── setup.py\n\n2 directories, 3 files\n";
    expect(names(parse(text))).toEqual([
      "project/src/", "project/src/a.py", "project/src/b/", "project/src/b/c.py", "project/setup.py",
    ]);
  });

  it("reads Windows tree /F output", () => {
    const text =
      "Folder PATH listing\nVolume serial number is 1234-ABCD\nC:.\n" +
      "│   a.txt\n│\n├───src\n│   │   main.c\n│   │\n│   └───util\n" +
      "│           u.c\n│\n└───docs\n        d.md\n";
    expect(names(parse(text))).toEqual(["a.txt", "src/", "src/main.c", "src/util/", "src/util/u.c", "docs/", "docs/d.md"]);
  });

  it("reads Windows tree /A output", () => {
    expect(names(parse("C:.\n+---src\n|   \\---util\n\\---docs\n"))).toEqual(["src/", "src/util/", "docs/"]);
  });

  it("ignores spacer lines made of guides", () => {
    expect(names(parse("app/\n│\n├── src/\n│   └── x.py\n│\n└── y.txt\n"))).toEqual(["app/src/", "app/src/x.py", "app/y.txt"]);
  });

  it("reads a folder emoji as a directory", () => {
    expect(names(parse("📁 app\n├── 📁 lib\n└── 📄 main.ts\n"))).toEqual(["app/lib/", "app/main.ts"]);
  });

  it("keeps names starting with a plus", () => {
    expect(names(parse("routes/\n├── +page.svelte\n└── +layout.ts\n"))).toEqual(["routes/+page.svelte", "routes/+layout.ts"]);
  });

  it("drops markdown and YAML comments", () => {
    expect(names(parse("- src/\n  - index.js  # main\n- package.json\n"))).toEqual(["src/", "src/index.js", "package.json"]);
    expect(names(parse("app/:\n  - main.py  # entry\n  - 'odd # name.txt'\n"))).toEqual(["app/main.py", "app/odd # name.txt"]);
  });
});

describe("path lists", () => {
  it("reads git ls-files output", () => {
    const text = "README.md\nsrc/index.ts\nsrc/utils/math.ts\n";
    expect(detectFormat(text)).toBe("paths");
    expect(names(parse(text))).toEqual(["README.md", "src/", "src/index.ts", "src/utils/", "src/utils/math.ts"]);
  });

  it("reads find output", () => {
    expect(names(parse(".\n./src\n./src/a.py\n./empty\n"))).toEqual(["src/", "src/a.py", "empty/"]);
  });

  it("reads Windows backslash paths", () => {
    expect(names(parse("src\\main.c\nsrc\\lib\\u.c\n"))).toEqual(["src/main.c", "src/lib/", "src/lib/u.c"]);
  });

  it("does not mistake a flat file list for paths", () => {
    expect(detectFormat("a.txt\nb.txt\n")).toBe("indented");
  });
});

describe("fragments and errors", () => {
  const FORMATS = ["indented", "tree", "ascii", "markdown", "json", "yaml", "paths"];
  const fragment = () => Node.dir("", [Node.file("a.py"), Node.dir("lib", [Node.file("b.py")]), Node.file("README.md")]);

  it("renders fragments without a fake root line", () => {
    expect(render(fragment(), "tree").startsWith("├── a.py")).toBe(true);
  });

  it.each(FORMATS)("round-trips a fragment as %s", (format) => {
    expect(parse(render(fragment(), format), "auto").equals(fragment())).toBe(true);
  });

  it("shows counts but no made-up size for parsed folders", () => {
    expect(render(parse("app/\n├── a.py\n└── b.py\n"), "tree", true).split("\n")[0]).toBe("app/ (2 files)");
  });

  it.each(["[1, 2]", '[{"type": "dir"}]', '{"children": []}'])("refuses malformed JSON %s", (text) => {
    expect(() => parse(text)).toThrow(ParseError);
  });

  it("finds nothing to parse in a bare fence", () => {
    expect(() => parse("```\n```\n")).toThrow(ParseError);
  });
});

describe("summarize", () => {
  it("counts what a structure would create", () => {
    expect(summarize("app/\n├── src/\n│   └── a.ts\n└── b.md\n")).toMatchObject({ format: "tree", folders: 2, files: 2 });
  });

  it("returns null for empty text", () => {
    expect(summarize("  \n")).toBeNull();
  });
});
