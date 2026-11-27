import { promises as fs } from 'fs';
import * as fsSync from 'fs';
import path from 'path';

const ICONS_BASE = path.resolve(process.cwd(), 'packages/ui/src/icons');
const SRC = path.resolve(process.cwd(), 'packages/ui/src/icons');
const SVG_SRC_DIR = path.join(ICONS_BASE, 'svg');
const TSX_DIR_DEFAULT = path.join(ICONS_BASE, 'tsx');
const TARGET_DIR = ICONS_BASE;
const TARGET_FILE = path.join(TARGET_DIR, 'index.ts');

// CLI: --direction=(tsx-from-svg|svg-from-tsx|both)  default: tsx-from-svg
//      --names=comma,separated,list   (only process those icon keys)
const argv = Object.fromEntries(process.argv.slice(2).map((a) => {
  const m = a.match(/^--([^=]+)=?(.*)$/);
  if (!m) return [a, true];
  return [m[1], m[2]];
}));
const DIRECTION = (argv.direction || 'tsx-from-svg');
const NAMES = argv.names ? argv.names.split(',').map(s => s.trim()).filter(Boolean) : null;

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
    const extraFiles = [];
    const targetExists = await fs.stat(TARGET_DIR).then(() => true).catch(() => false);
    if (targetExists) {
      const walkSync = (d) => {
        const out = [];
        for (const dirent of fsSync.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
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
  const TSX_DIR = path.join(TARGET_DIR, 'tsx');
  const TARGET_SVG_DIR = path.join(TARGET_DIR, 'svg');
  await ensureDir(TSX_DIR);
  await ensureDir(TARGET_SVG_DIR);

  const doTsxFromSvg = DIRECTION === 'tsx-from-svg' || DIRECTION === 'both';
  const doSvgFromTsx = DIRECTION === 'svg-from-tsx' || DIRECTION === 'both';

  const entries = [];

  if (doTsxFromSvg) {
    let svgSourceDir = null;
    const svgDirExists = await fs.stat(SVG_SRC_DIR).then(() => true).catch(() => false);
    if (svgDirExists) {
      const found = await walk(SVG_SRC_DIR);
      if (found.length) svgSourceDir = SVG_SRC_DIR;
      else {
        const rootEntries = await fs.readdir(SRC, { withFileTypes: true });
        const rootSvgs = rootEntries.filter(d => d.isFile() && /\.svg$/i.test(d.name)).map(d => path.join(SRC, d.name));
        const rootDirs = rootEntries.filter(d => d.isDirectory() && d.name !== 'tsx' && d.name !== 'svg').map(d => d.name);
        if (rootSvgs.length || rootDirs.length) {
          for (const f0 of rootSvgs) {
            const dest0 = path.join(SVG_SRC_DIR, path.basename(f0));
            await ensureDir(path.dirname(dest0));
            await fs.rename(f0, dest0).catch((e) => console.error('[icons-gen] move failed', f0, e));
          }
          for (const d0 of rootDirs) {
            const srcDir = path.join(SRC, d0);
            const destDir = path.join(SVG_SRC_DIR, d0);
            const foundInDir = await walk(srcDir).then(res => res.length).catch(() => 0);
            if (foundInDir) {
              await fs.rename(srcDir, destDir).catch((e) => console.error('[icons-gen] move dir failed', srcDir, e));
            }
          }
          const found2 = await walk(SVG_SRC_DIR);
          if (found2.length) svgSourceDir = SVG_SRC_DIR;
        }
      }
    }
    if (!svgSourceDir) svgSourceDir = SRC;
    const filesFromSvgDir = await walk(svgSourceDir);
    const filesFromSrc = await walk(SRC);
    const byKey = new Map();
    for (const f of [...filesFromSvgDir, ...filesFromSrc]) {
      let rel = path.relative(svgSourceDir, f);
      if (rel.startsWith('..')) rel = path.relative(SRC, f);
      const name = safeName(rel);
      if (!byKey.has(name)) byKey.set(name, f);
    }
    const svgFiles = Array.from(byKey.values());
    console.info(`[icons-gen] processing ${svgFiles.length} svg files (merged from ${svgSourceDir} and ${SRC})`);

    for (const f of svgFiles) {
      let rel = path.relative(svgSourceDir, f);
      if (rel.startsWith('..')) rel = path.relative(SRC, f);
      const name = safeName(rel);
      if (NAMES && !NAMES.includes(name)) continue;

      console.debug(`[icons-gen] copy: ${rel} -> ${path.join(TARGET_SVG_DIR, rel)} (key: ${name})`);
      const dest = path.join(TARGET_SVG_DIR, rel);
      const destDir = path.dirname(dest);
      await ensureDir(destDir);
      await fs.copyFile(f, dest).catch((e) => console.error('[icons-gen] copy failed', f, e));

      const content = await fs.readFile(f, 'utf8');
      entries.push({ name, content });
    }
  }

  if (doSvgFromTsx) {
    const tsxSourceDir = TSX_DIR_DEFAULT;
    const tsxExists = await fs.stat(tsxSourceDir).then(() => true).catch(() => false);
    if (!tsxExists) {
      console.info('[icons-gen] no tsx source folder found at', tsxSourceDir);
    } else {
      const walkTsx = async (dir) => {
        const ents = await fs.readdir(dir, { withFileTypes: true });
        const out = [];
        for (const ent of ents) {
          const full = path.join(dir, ent.name);
          if (ent.isDirectory()) out.push(...await walkTsx(full));
          else if (/\.tsx$/i.test(ent.name)) out.push(full);
        }
        return out;
      };
      const tsxFiles = await walkTsx(tsxSourceDir);
      for (const f of tsxFiles) {
        const base = path.relative(tsxSourceDir, f).replace(/\\/g, '/');
        const name = base.replace(/\.tsx$/i, '');
        if (NAMES && !NAMES.includes(name)) continue;

        const txt = await fs.readFile(f, 'utf8');
        const m = txt.match(/innerHTML=\{((?:"(?:\\.|[^\"])*")|(?:'(?:\\.|[^'])*'))\}/s);
        if (m) {
          try {
            const svgString = JSON.parse(m[1]);
            const dest = path.join(TARGET_SVG_DIR, `${name}.svg`);
            await fs.writeFile(dest, svgString, 'utf8');
            entries.push({ name, content: svgString });
            console.debug('[icons-gen] extracted svg from tsx:', name);
          } catch (e) {
            console.error('[icons-gen] failed parsing innerHTML string in', f, e);
          }
        } else {
          console.warn('[icons-gen] no innerHTML literal found in', f);
        }
      }
    }
  }

  if (targetExists) {
    const walkSync = (d) => {
      const out = [];
      for (const dirent of fsSync.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
        const full = path.join(d, dirent.name);
        if (dirent.isDirectory()) out.push(...walkSync(full));
        else if (/\.svg$/i.test(dirent.name)) out.push(full);
      }
      return out;
    };
    const targetSvgs = walkSync(TARGET_SVG_DIR);
    const known = new Set(entries.map(e => e.name));
    for (const f of targetSvgs) {
      const rel = path.relative(TARGET_SVG_DIR, f);
      const key = safeName(rel);
      if (!known.has(key) && (!NAMES || NAMES.includes(key))) {
        try {
          const content = await fs.readFile(f, 'utf8');
          entries.push({ name: key, content });
        } catch (e) {
          console.error('[icons-gen] failed reading extra file', f, e);
        }
      }
    }
  }

  const compImports = [];
  const compEntries = [];
  if (doTsxFromSvg) {
    for (const e of entries) {
      const compName = 'Icon_' + e.name.replace(/[^a-zA-Z0-9_$]/g, '_');
      const compRelPath = `./tsx/${e.name}`;
      compImports.push({ var: compName, path: compRelPath, key: e.name });

      let svgMarkup = e.content.replace(/\s(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
      svgMarkup = svgMarkup.replace(/<svg([^>]*)>/i, (match, attrs) => {
        let s = "<svg" + attrs;
        if (!/preserveAspectRatio=/i.test(attrs)) s += ' preserveAspectRatio="xMidYMid meet"';
        if (!/width=/i.test(attrs)) s += ' width="100%"';
        if (!/height=/i.test(attrs)) s += ' height="100%"';
        if (!/style=/i.test(attrs)) s += ' style="display:inline-block;vertical-align:middle;color:inherit;"';
        s += ">";
        return s;
      });
      const safeSvg = JSON.stringify(svgMarkup);
      const compOut = `import { Component } from "solid-js";\n\n` +
        `const ${compName}: Component<{ class?: string; style?: any; title?: string }> = (props) => {\n` +
        `  return (<span class={props.class} style={props.style} title={props.title} innerHTML={${safeSvg}} />);\n` +
        `};\n\nexport default ${compName};\n`;
      const compFile = path.join(TSX_DIR, `${e.name}.tsx`);
      await fs.writeFile(compFile, compOut, 'utf8').catch((err) => console.error('[icons-gen] failed writing component', compFile, err));

      compEntries.push({ name: e.name, compName });
    }
  }

  // Sort by name so the manifest is deterministic (readdir order differs between Node and Bun).
  const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  entries.sort(byName);
  compImports.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  compEntries.sort(byName);

  let out = `// GENERATED FILE - DO NOT EDIT\n// Icons manifest generated from ${path.relative(process.cwd(), SRC)}\n\n`;
  for (const imp of compImports) {
    out += `import ${imp.var} from '${imp.path}';\n`;
  }
  out += `\n`;

  out += `export const ICONS_RAW: Record<string,string> = {\n`;
  for (const e of entries) {
    const safe = JSON.stringify(e.content);
    out += `  "${e.name}": ${safe},\n`;
  }
  out += `};\n\n`;

  out += `export const ICONS_COMPONENTS: Record<string, any> = {\n`;
  for (const c of compEntries) {
    out += `  "${c.name}": ${c.compName},\n`;
  }
  out += `};\n\n`;

  out += `export const ICONS: Record<string, any> = { ...ICONS_RAW, ...ICONS_COMPONENTS };\n\n`;

  out += `export default ICONS_RAW;\n`;

  await fs.writeFile(TARGET_FILE, out, 'utf8');
  console.info(`[icons-gen] Wrote ${TARGET_FILE} with ${entries.length} icons (and generated ${compEntries.length} TSX components).`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1].endsWith('generate-component-icons.js')) {
  main();
}
