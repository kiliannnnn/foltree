import { promises as fs } from 'fs';
import * as fsSync from 'fs';
import path from 'path';

const SRC = path.resolve(process.cwd(), 'packages/components/src/icons');
const TARGET_DIR = path.resolve(process.cwd(), 'packages/components/src/icons');
const TARGET_FILE = path.join(TARGET_DIR, 'index.ts');

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      const sub = await walk(full);
      files.push(...sub);
    } else if (/\.svg$/i.test(ent.name)) {
      files.push(full);
    }
  }
  return files;
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

function safeName(rel) {
  return rel.replace(/\\/g, '/').replace(/\//g, '-').replace(/\.svg$/i, '');
}

async function main() {
  try {
    const srcExists = await fs.stat(SRC).then(() => true).catch(() => false);
    if (!srcExists) {
      console.error(`Source icons folder not found: ${SRC}`);
      process.exit(1);
    }
    console.info('[icons-gen] scanning source folder:', SRC);
    const files = await walk(SRC);
    console.info(`[icons-gen] found ${files.length} .svg files in source`);
    // Also check target folder for any SVGs that exist there but not in source
    const extraFiles = [];
    const targetExists = await fs.stat(TARGET_DIR).then(() => true).catch(() => false);
    if (targetExists) {
      const walkSync = (d) => {
        const out = [];
        for (const dirent of fsSync.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, dirent.name);
          if (dirent.isDirectory()) out.push(...walkSync(full));
          else if (/\.svg$/i.test(dirent.name)) out.push(full);
        }
        return out;
      };
      const targetSvgs = walkSync(TARGET_DIR);
      const known = new Set(files.map(f => safeName(path.relative(SRC, f))));
      for (const f of targetSvgs) {
        const rel = path.relative(TARGET_DIR, f);
        const key = safeName(rel);
        if (!known.has(key)) {
          console.info('[icons-gen] found icon in target but not source:', rel, '(will include)');
          extraFiles.push({ full: f, rel, key });
        }
      }
      if (extraFiles.length) console.info(`[icons-gen] will include ${extraFiles.length} extra icons from ${TARGET_DIR}`);
    }
    await ensureDir(TARGET_DIR);

    // Copy svgs into target folder to keep them alongside the components package
    for (const f of files) {
      const rel = path.relative(SRC, f);
      const name = safeName(rel);
      console.debug(`[icons-gen] copy: ${rel} -> ${path.join(TARGET_DIR, rel)} (key: ${name})`);
      const dest = path.join(TARGET_DIR, rel);
      const destDir = path.dirname(dest);
      await ensureDir(destDir);
      await fs.copyFile(f, dest).catch((e) => console.error('[icons-gen] copy failed', f, e));
    }
    // ensure extraFiles are present in target (they already are) and will be read into the manifest

    // Build manifest
    const entries = [];
    for (const f of files) {
      const rel = path.relative(SRC, f);
      const name = safeName(rel);
      const content = await fs.readFile(f, 'utf8');
      console.debug(`[icons-gen] manifest entry: ${name}`);
      entries.push({ name, content });
    }
    // include extra files discovered in target
    for (const ef of extraFiles) {
      try {
        const content = await fs.readFile(ef.full, 'utf8');
        console.debug(`[icons-gen] manifest extra entry: ${ef.key}`);
        entries.push({ name: ef.key, content });
      } catch (e) {
        console.error('[icons-gen] failed reading extra file', ef.full, e);
      }
    }

    let out = `// GENERATED FILE - DO NOT EDIT\n// Icons manifest generated from ${SRC}\n\nexport const ICONS_RAW: Record<string,string> = {\n`;
    for (const e of entries) {
      const safe = JSON.stringify(e.content);
      out += `  "${e.name}": ${safe},\n`;
    }
    out += `};\n\nexport default ICONS_RAW;\n`;

    await fs.writeFile(TARGET_FILE, out, 'utf8');
    console.info(`[icons-gen] Wrote ${TARGET_FILE} with ${entries.length} icons.`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1].endsWith('generate-icons-manifest.js')) {
  main();
}
