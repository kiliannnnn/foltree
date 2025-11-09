import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// compute __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Write the generated class map into packages/core (classes.html)
const outDir = path.join(__dirname, '..', 'packages', 'core');
const outFile = path.join(outDir, 'classes.html');

// File extensions to scan
const exts = new Set(['.js', '.jsx', '.ts', '.tsx', '.astro']);

// Walk directory recursively and yield file paths
async function* walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === 'dist' || e.name === 'target') continue;
      yield* walk(full);
    } else if (exts.has(path.extname(e.name))) {
      yield full;
    }
  }
}

// Detect whether a file imports from the components package
function importsComponents(source) {
  // match: from 'components' or paths that contain packages/components
  return /from\s+['"][^'"]*packages\/components[^'"]*['"]/.test(source)
    || /from\s+['"]components['"]/.test(source)
    || /import\s+['"]components['"]/.test(source)
    || /import\s+['"][^'"]*packages\/components[^'"]*['"]/.test(source);
}

// Extract literal class / className attributes from a tag attribute string
function extractClassesFromAttrs(attrText) {
  const classes = [];
  // match class="..." or class='...' or class={`...`} or className="..."
  const re = /(class(Name)?\s*=\s*)(["'`])([\s\S]*?)\3/g;
  let m;
  while ((m = re.exec(attrText)) !== null) {
    const raw = m[4].trim();
    if (!raw) continue;
    // remove interpolation placeholders like ${...}
    const cleaned = raw.replace(/\$\{[^}]*\}/g, '');
    cleaned.split(/\s+/).forEach(t => {
      if (t) classes.push(t);
    });
  }
  return classes;
}

// Parse a file and collect classes from component usage sites
async function collectClassesFromFile(filePath) {
  const content = await fs.readFile(filePath, 'utf8');
  if (!importsComponents(content)) return [];

  const classes = [];
  // Find JSX/HTML-like component tags that start with uppercase letter
  const tagRe = /<([A-Z][A-Za-z0-9_]*)\b([^>]*)\/?>(?:<\/\1>)?/g;
  let m;
  while ((m = tagRe.exec(content)) !== null) {
    const attrText = m[2] || '';
    classes.push(...extractClassesFromAttrs(attrText));
  }

  // Also look for class attributes in plain HTML elements that might include daisyUI classes
  const htmlClassRe = /<(?:[a-z][a-z0-9-]*)\b([^>]*)>/gi;
  while ((m = htmlClassRe.exec(content)) !== null) {
    const attrText = m[1] || '';
    classes.push(...extractClassesFromAttrs(attrText));
  }

  return classes;
}

async function main() {
  const root = path.join(__dirname, '..');
  const files = [];
  for await (const f of walk(root)) files.push(f);

  const classSet = new Set();
  for (const f of files) {
    try {
      const cls = await collectClassesFromFile(f);
      cls.forEach(c => classSet.add(c));
    } catch (err) {
      // ignore parse/read errors for now
    }
  }

  // Fallback: keep some common component classes to be safe
  ['badge', 'btn', 'input', 'select', 'textarea', 'avatar', 'indicator', 'card',
   // tooltip helpers: base, placements, state, content and color variants
   'tooltip', 'tooltip-top', 'tooltip-right', 'tooltip-bottom', 'tooltip-left', 'tooltip-open', 'tooltip-content',
   'tooltip-primary','tooltip-secondary','tooltip-accent','tooltip-info','tooltip-success','tooltip-warning','tooltip-error','tooltip-neutral'
  ].forEach(c => classSet.add(c));

  // Also include responsive visibility utilities used by Tooltip: hidden and prefix:block/prefix:hidden
  const prefixes = ['sm', 'md', 'lg', 'xl', '2xl'];
  classSet.add('hidden');
  prefixes.forEach(p => {
    classSet.add(`${p}:block`);
    classSet.add(`${p}:hidden`);
  });

  const content = `<div style="display:none" class="${[...classSet].join(' ')}"></div>`;
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outFile, content, 'utf8');
  console.log('Wrote', outFile);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
