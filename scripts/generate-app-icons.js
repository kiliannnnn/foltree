import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import {
  generateFaviconFiles,
  generateFaviconHtml,
} from "@realfavicongenerator/generate-favicon";
import { scaleSvg } from "@realfavicongenerator/generate-favicon/dist/svg/index.js";
import {
  getNodeImageAdapter,
  loadAndConvertToSvg,
} from "@realfavicongenerator/image-adapter-node";

const root = process.cwd();
const source = path.join(root, "assets/icon.svg");
const settings = path.join(root, "assets/favicon-settings.json");
const faviconData = path.join(root, "apps/light/.generated/favicon-data.json");
const lightPublic = path.join(root, "apps/light/public");
const extensionPublic = path.join(root, "apps/extension/public");
const extensionIconSizes = [16, 32, 48, 128];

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

const generateExtensionIcons = async () => {
  const imageAdapter = await getNodeImageAdapter();
  const masterIcon = await loadAndConvertToSvg(source);

  await mkdir(extensionPublic, { recursive: true });
  await Promise.all(extensionIconSizes.map(async (size) => {
    const icon = await imageAdapter.convertSvgToPng(
      scaleSvg(masterIcon, size, imageAdapter),
    );
    await writeFile(
      path.join(extensionPublic, `icon-${size}.png`),
      await toBytes(icon),
    );
  }));
};

const commands = {
  heavy: [
    "npm",
    [
      "run",
      "tauri",
      "-w",
      "heavy",
      "--",
      "icon",
      source,
    ],
  ],
};

const requestedTarget = process.argv[2] ?? "all";
const targets = requestedTarget === "all"
  ? ["light", "heavy", "extension"]
  : [requestedTarget];

for (const target of targets) {
  if (target === "light") {
    console.info("[icons] generating light icons");
    await generateLightIcons();
    continue;
  }
  if (target === "extension") {
    console.info("[icons] generating extension icons");
    await generateExtensionIcons();
    continue;
  }

  const command = commands[target];
  if (!command) {
    console.error(`Unknown icon target "${target}". Use light, heavy, extension, or all.`);
    process.exit(1);
  }

  const [executable, args] = command;
  console.info(`[icons] generating ${target} icons`);
  const result = spawnSync(executable, args, {
    cwd: root,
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
