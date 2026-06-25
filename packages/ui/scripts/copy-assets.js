import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const packageRoot = path.resolve(path.dirname(__filename), "..");
const src = path.join(packageRoot, "src");
const dist = path.join(packageRoot, "dist");

async function copyAsset(name) {
  await fs.cp(path.join(src, name), path.join(dist, name), { recursive: true });
}

await copyAsset("styles.css");
await copyAsset("tokens");
