/** Command line interface: `foltree scan` and `foltree build`. */

import { readFile, writeFile } from "node:fs/promises";
import { parseArgs, type ParseArgsConfig } from "node:util";
import {
  BuildError,
  DEFAULT_IGNORE,
  FORMATS,
  IgnoreRules,
  ParseError,
  ScanError,
  UnknownFormatError,
  formatSize,
  parse,
  render,
  resolveFormat,
} from "core";
import { build, resolvePath, scan, writeReadme } from "core/node";

export const VERSION = "4.0.0";

export interface Io {
  stdout(text: string): void;
  stderr(text: string): void;
  /** The whole of stdin, or null when it is an interactive terminal. */
  readStdin(): Promise<string | null>;
}

class UsageError extends Error {}

const HELP = `foltree ${VERSION} - turn folders into text, and text back into folders.

Usage:
  foltree scan [PATH] [options]     print a folder's structure as text
  foltree build [options]           create folders from a text structure

Run \`foltree <command> --help\` for the options of a command.
`;

const SCAN_HELP = `Usage: foltree scan [PATH] [options]

Print a folder's structure as text. PATH defaults to the current folder.

  -f, --format FORMAT      ${FORMATS.join(", ")} (default: tree)
  -o, --output FILE        write to FILE instead of stdout
  -d, --max-depth N        stop after N levels
  -s, --sizes              include file sizes and counts
      --gitignore          also apply the folder's .gitignore
      --follow-symlinks    descend into symlinked folders
      --summary            print a totals line to stderr
  -i, --ignore PATTERN     gitignore-style pattern to skip (repeatable)
      --no-default-ignore  do not apply the built-in list (${DEFAULT_IGNORE.slice(0, 4).join(", ")}, ...)
`;

const BUILD_HELP = `Usage: foltree build [options]

Create folders and empty files from a text structure. Any format is
accepted, including a whole chat answer: only its first code block is read.

  -i, --input FILE         structure file (default: stdin)
  -o, --output DIR         destination folder (default: ./output)
  -f, --format FORMAT      input format (default: auto-detect)
      --dry-run            list what would be created
      --overwrite          empty files that already exist
      --readme             write a README.md describing the structure
      --ignore PATTERN     gitignore-style pattern to skip (repeatable)
`;

function formatOption(value: string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  if (value.trim().toLowerCase() === "auto") return "auto";
  try {
    return resolveFormat(value);
  } catch (error) {
    throw new UsageError((error as UnknownFormatError).message);
  }
}

function parseCommand<T extends NonNullable<ParseArgsConfig["options"]>>(
  args: string[],
  options: T,
  allowPositionals: boolean,
) {
  try {
    return parseArgs({ args, options: { ...options, help: { type: "boolean", short: "h" } }, allowPositionals, strict: true });
  } catch (error) {
    throw new UsageError((error as Error).message);
  }
}

async function cmdScan(args: string[], io: Io): Promise<number> {
  const { values, positionals } = parseCommand(
    args,
    {
      format: { type: "string", short: "f" },
      output: { type: "string", short: "o" },
      "max-depth": { type: "string", short: "d" },
      sizes: { type: "boolean", short: "s" },
      gitignore: { type: "boolean" },
      "follow-symlinks": { type: "boolean" },
      summary: { type: "boolean" },
      ignore: { type: "string", short: "i", multiple: true },
      "no-default-ignore": { type: "boolean" },
    },
    true,
  );
  if (values.help) {
    io.stdout(SCAN_HELP);
    return 0;
  }
  if (positionals.length > 1) throw new UsageError(`unexpected argument: ${positionals[1]}`);

  const format = formatOption(values.format, "tree");
  let maxDepth: number | null = null;
  if (values["max-depth"] !== undefined) {
    maxDepth = Number(values["max-depth"]);
    if (!Number.isInteger(maxDepth) || maxDepth < 0) {
      throw new UsageError(`--max-depth needs a whole number, got '${values["max-depth"]}'`);
    }
  }
  const rules = new IgnoreRules(values["no-default-ignore"] ? [] : DEFAULT_IGNORE).addMany(values.ignore ?? []);

  let tree;
  try {
    tree = await scan(positionals[0] ?? ".", {
      rules,
      maxDepth,
      sizes: values.sizes,
      gitignore: values.gitignore,
      followSymlinks: values["follow-symlinks"],
    });
  } catch (error) {
    if (error instanceof ScanError) {
      io.stderr(`error: ${error.message}\n`);
      return 1;
    }
    throw error;
  }

  const text = render(tree, format, values.sizes ?? false) + "\n";
  if (values.output) {
    await writeFile(values.output, text, "utf8");
    io.stderr(`Wrote ${values.output}\n`);
  } else {
    io.stdout(text);
  }
  if (values.summary) {
    const size = values.sizes ? `, ${formatSize(tree.totalSize)}` : "";
    io.stderr(`${tree.dirCount} directories, ${tree.fileCount} files${size}\n`);
  }
  return 0;
}

async function cmdBuild(args: string[], io: Io): Promise<number> {
  const { values, positionals } = parseCommand(
    args,
    {
      input: { type: "string", short: "i" },
      output: { type: "string", short: "o" },
      format: { type: "string", short: "f" },
      "dry-run": { type: "boolean" },
      overwrite: { type: "boolean" },
      readme: { type: "boolean" },
      ignore: { type: "string", multiple: true },
      // Accepted so older scripts keep working; building never applies the
      // default list, so there is nothing for it to turn off.
      "no-default-ignore": { type: "boolean" },
    },
    false,
  );
  if (values.help) {
    io.stdout(BUILD_HELP);
    return 0;
  }
  if (positionals.length) throw new UsageError(`unexpected argument: ${positionals[0]}`);
  const format = formatOption(values.format, "auto");
  const output = values.output ?? "output";

  let text: string;
  if (values.input) {
    try {
      text = await readFile(values.input, "utf8");
    } catch (error) {
      io.stderr(`error: ${(error as Error).message}\n`);
      return 1;
    }
  } else {
    const stdin = await io.readStdin();
    if (stdin === null) {
      io.stderr("error: pass a structure with --input FILE or on stdin\n");
      return 2;
    }
    text = stdin;
  }

  let tree;
  try {
    tree = parse(text, format);
  } catch (error) {
    if (error instanceof ParseError || error instanceof UnknownFormatError) {
      io.stderr(`error: ${error.message}\n`);
      return 1;
    }
    throw error;
  }

  let created: string[];
  try {
    created = await build(tree, output, {
      dryRun: values["dry-run"],
      overwrite: values.overwrite,
      // Only explicit patterns: the default list is for scanning, and a
      // structure that names `.env` or `build/` means to create them.
      rules: values.ignore?.length ? new IgnoreRules(values.ignore) : null,
    });
  } catch (error) {
    if (error instanceof BuildError) {
      io.stderr(`error: ${error.message}\n`);
      return 1;
    }
    throw error;
  }

  if (values["dry-run"]) {
    for (const path of created) io.stdout(path + "\n");
    io.stderr(`${created.length} entries would be created\n`);
    return 0;
  }

  if (values.readme) {
    const readme = await writeReadme(tree, output, format === "auto" ? "tree" : format);
    if (readme === null) io.stderr("Kept the existing README.md\n");
  }
  io.stderr(`Created ${created.length} entries in ${resolvePath(output)}\n`);
  return 0;
}

export async function main(argv: string[], io: Io): Promise<number> {
  const [command, ...rest] = argv;
  try {
    switch (command) {
      case "scan":
        return await cmdScan(rest, io);
      case "build":
        return await cmdBuild(rest, io);
      case "--version":
      case "-v":
        io.stdout(`foltree ${VERSION}\n`);
        return 0;
      case undefined:
      case "help":
      case "--help":
      case "-h":
        io.stdout(HELP);
        return 0;
      default:
        throw new UsageError(`unknown command '${command}'`);
    }
  } catch (error) {
    if (error instanceof UsageError) {
      io.stderr(`foltree: ${error.message}\nRun \`foltree --help\` for usage.\n`);
      return 2;
    }
    throw error;
  }
}
