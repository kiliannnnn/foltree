import { describe, expect, it } from "bun:test";
import { parse } from "../src/tree/parse.js";

const kinds = (text: string) =>
  Object.fromEntries([...parse(text).walk()].slice(1).map((node) => [node.name, node.isDir ? "dir" : "file"]));

describe("trailing slashes", () => {
  it("reads bare names as files when folders are marked", () => {
    expect(kinds("app/\n├── assets/\n├── gradlew\n└── linked")).toEqual({ assets: "dir", gradlew: "file", linked: "file" });
  });

  it("does the same for a path list with marked folders", () => {
    expect(kinds("app/assets/\napp/gradlew")).toEqual({ assets: "dir", gradlew: "file" });
  });

  it("guesses when a folder with children is not marked", () => {
    expect(kinds("app/\n├── src\n│   └── main.ts\n└── assets")).toEqual({ src: "dir", "main.ts": "file", assets: "dir" });
  });

  it("guesses when only the root is marked", () => {
    expect(kinds("app/\n├── assets\n└── README.md")).toEqual({ assets: "dir", "README.md": "file" });
  });

  it("guesses when nothing is marked", () => {
    expect(kinds("app\n├── assets\n└── README.md")).toEqual({ assets: "dir", "README.md": "file" });
  });
});
