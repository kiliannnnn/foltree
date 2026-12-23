import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import {
  generateFaviconFiles,
  generateFaviconHtml,
} from "@realfavicongenerator/generate-favicon";
import {
  getNodeImageAdapter,
  loadAndConvertToSvg,
} from "@realfavicongenerator/image-adapter-node";

const root = process.cwd();
const source = path.join(root, "assets/icon.svg");
// Desktop icons keep the usual margin around the shape; favicons fill their box.
const desktopSource = path.join(root, "assets/icon-desktop.svg");
const settings = path.join(root, "assets/favicon-settings.json");
const faviconData = path.join(root, "apps/light/.generated/favicon-data.json");
const lightPublic = path.join(root, "apps/light/public");

const toBytes = async (data) => {
  if (data instanceof Blob) {
    return new Uint8Array(await data.arrayBuffer());
  }
  return data;
};

const generateLightIcons = async () => {
  const imageAdapter = await getNodeImageAdapter();
  const faviconSettings = JSON.parse(await readFile(settings, "utf8"));
  const files = await generateFaviconFiles(
    { icon: await loadAndConvertToSvg(source) },
    faviconSettings,
    imageAdapter,
  );

  await mkdir(lightPublic, { recursive: true });
  await Promise.all(Object.entries(files).map(async ([fileName, data]) => (
    writeFile(path.join(lightPublic, fileName), await toBytes(data))
  )));

  await mkdir(path.dirname(faviconData), { recursive: true });
  const html = generateFaviconHtml(faviconSettings);
  await writeFile(faviconData, `${JSON.stringify(html, null, 2)}\n`);
};

const commands = {
  heavy: ["bun", ["run", "tauri", "icon", desktopSource], path.join(root, "apps/heavy")],
};

const requestedTarget = process.argv[2] ?? "all";
const targets = requestedTarget === "all"
  ? ["light", "heavy"]
  : [requestedTarget];

for (const target of targets) {
  if (target === "light") {
    console.info("[icons] generating light icons");
    await generateLightIcons();
    continue;
  }

  const command = commands[target];
  if (!command) {
    console.error(`Unknown icon target "${target}". Use light, heavy, or all.`);
    process.exit(1);
  }

  const [executable, args, commandCwd] = command;
  console.info(`[icons] generating ${target} icons`);
  const result = spawnSync(executable, args, {
    cwd: commandCwd ?? root,
    stdio: "inherit",
  });

  if (result.error) {
    console.error(`[icons] failed to start ${target} generator:`, result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
