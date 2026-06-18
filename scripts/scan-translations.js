#!/usr/bin/env node
/*
Scan translation JSON files and search source files for usages.
Reports:
 - unused translation keys
 - duplicated translation values
 - occurrences (file, path, line)

Usage:
 node scripts/scan-translations.js --translations apps/heavy/src/i18n --src apps --src packages

If no args provided, defaults try to find common locations.
*/

import fs from 'fs/promises';
import path from 'path';

const argv = process.argv.slice(2);
const repoRoot = process.cwd();

function parseArgs(argv) {
  const res = { translations: [], src: [], out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--translations' || a === '-t') {
      i++; if (!argv[i]) break; res.translations.push(argv[i]);
    } else if (a === '--open') {
      res.open = true;
    } else if (a === '--vscode') {
      res.vscode = true;
    } else if (a === '--root') {
      i++; if (!argv[i]) break; res.root = argv[i];
    } else if (a === '--no-prefix') {
      res.prefix = false;
    } else if (a === '--prefix') {
      res.prefix = true;
    } else if (a === '--summary') {
      res.summary = true;
    } else if (a === '--fail-unused') {
      i++; res.failUnused = Number(argv[i]);
    } else if (a === '--fail-duplicates') {
      i++; res.failDuplicates = Number(argv[i]);
    } else if (a === '--fail-missing') {
      i++; res.failMissing = Number(argv[i]);
    } else if (a === '--ci') {
      res.ci = true;
    } else if (a === '--src' || a === '-s') {
      i++; if (!argv[i]) break; res.src.push(argv[i]);
    } else if (a === '--out' || a === '-o') {
      i++; res.out = argv[i];
    } else if (a === '--help' || a === '-h') {
      res.help = true;
    } else {
      // treat as path to translations if ends with .json or directory
      res.translations.push(a);
    }
  }
  return res;
}

async function fileExists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

async function collectTranslationFiles(paths) {
  // collect .json, .js and .ts translation files
  const files = [];
  const exts = new Set(['.json', '.js', '.ts', '.mjs', '.cjs']);
  for (const p of paths) {
    const abs = path.resolve(p);
    if (!await fileExists(abs)) continue;
    const st = await fs.stat(abs);
    if (st.isDirectory()) {
      // recurse and find translation files
      const stack = [abs];
      while (stack.length) {
        const dir = stack.pop();
        const entries = await fs.readdir(dir, { withFileTypes: true });
        for (const e of entries) {
          const full = path.join(dir, e.name);
          if (e.isDirectory()) stack.push(full);
          else if (e.isFile() && exts.has(path.extname(e.name))) {
            // heuristic: prefer files inside a "locales" folder or files named like 'en.ts' / 'es.json'
            const rel = path.relative(abs, full);
            const base = path.basename(full, path.extname(full));
            const isLocaleDir = full.split(path.sep).includes('locales');
            const looksLikeLang = /^[a-z]{2,3}$/i.test(base);
            if (isLocaleDir || looksLikeLang || path.extname(full) === '.json') files.push(full);
          }
        }
      }
    } else if (st.isFile() && exts.has(path.extname(abs))) {
      const base = path.basename(abs, path.extname(abs));
      const isLocaleDir = abs.split(path.sep).includes('locales');
      const looksLikeLang = /^[a-z]{2,3}$/i.test(base);
      if (isLocaleDir || looksLikeLang || path.extname(abs) === '.json') files.push(abs);
    }
  }
  return files;
}

// Convert a Babel ObjectExpression (or similar) AST node to a plain JS object
function objectExpressionToObject(node) {
  if (!node) return undefined;
  const t = (n) => n && n.type;
  if (t(node) === 'ObjectExpression') {
    const out = {};
    for (const prop of node.properties) {
      if (prop.type === 'ObjectProperty' || prop.type === 'Property') {
        let key = null;
        if (prop.key.type === 'Identifier') key = prop.key.name;
        else if (prop.key.type === 'StringLiteral' || prop.key.type === 'Literal') key = prop.key.value;
        else continue; // skip computed or complex keys
        const valNode = prop.value;
        if (valNode.type === 'StringLiteral' || valNode.type === 'Literal') out[key] = valNode.value;
        else if (valNode.type === 'TemplateLiteral' && valNode.expressions.length === 0) out[key] = valNode.quasis.map(q => q.value.cooked).join('');
        else if (valNode.type === 'ObjectExpression') out[key] = objectExpressionToObject(valNode);
        else if (valNode.type === 'ArrayExpression') out[key] = valNode.elements.map(el => (el && el.type === 'StringLiteral') ? el.value : null);
        else if (valNode.type === 'NumericLiteral') out[key] = valNode.value;
        else if (valNode.type === 'BooleanLiteral') out[key] = valNode.value;
        else out[key] = null; // unknown expression
      }
      // skip SpreadElement, etc.
    }
    return out;
  }
  return undefined;
}

async function parseTranslationFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const raw = await readFileUtf8(filePath);
  if (raw === null) return null;
  // JSON files are straightforward
  if (ext === '.json') {
    try {
      return JSON.parse(raw);
    } catch (err) {
      console.warn('Failed to parse JSON', filePath, err.message);
      return null;
    }
  }

  // Try to use Babel parser (if available) to extract export default object
  // quick regex: handle patterns like `export const en = { ... } as const;` or
  // `const en = { ... }; export default en;` even when Babel isn't installed
  const exportConstMatch = raw.match(/export\s+const\s+([A-Za-z0-9_]+)\s*=\s*({[\s\S]*?})\s*(?:as\s+const)?\s*;?/m);
  if (exportConstMatch) {
    try {
      // attempt to evaluate the object literal directly
      // eslint-disable-next-line no-new-func
      const fn = new Function('return (' + exportConstMatch[2] + ')');
      const val = fn();
      if (val && typeof val === 'object') return val;
    } catch (err) {
      // fallthrough to parser/fallback
    }
  }
  // handle pattern: const NAME = { ... }; export default NAME;
  const constMatch = raw.match(/const\s+([A-Za-z0-9_]+)\s*=\s*({[\s\S]*?})/m);
  const hasDefaultExportOfConst = constMatch && raw.includes(`export default ${constMatch[1]}`);
  if (constMatch && hasDefaultExportOfConst) {
    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function('return (' + constMatch[2] + ')');
      const val = fn();
      if (val && typeof val === 'object') return val;
    } catch (err) {
      // fallthrough
    }
  }

  const parser = await tryLoadBabel();
  if (parser) {
    try {
      const ast = parser.parse(raw, { sourceType: 'module', plugins: ['typescript', 'jsx'] });
      // look for ExportDefaultDeclaration with ObjectExpression
      let found = null;
      walkAst(ast, (node) => {
        if (node.type === 'ExportDefaultDeclaration' && node.declaration) {
          if (node.declaration.type === 'ObjectExpression') found = node.declaration;
          else if (node.declaration.type === 'Identifier') {
            // find variable declaration for that identifier
            const name = node.declaration.name;
            walkAst(ast, (n) => {
              if ((n.type === 'VariableDeclarator' || n.type === 'VariableDeclaration') && n.id && n.id.name === name && n.init && n.init.type === 'ObjectExpression') {
                found = n.init;
              }
            });
          }
        }
      });
      if (found) return objectExpressionToObject(found);
    } catch (err) {
      // parsing failed, fall through to fallback
    }
  }

  // Fallback: try to extract a trailing object after "export default"
  const m = raw.match(/export\s+default\s+([\s\S]*);?\s*$/m);
  if (m && m[1]) {
    let objText = m[1].trim();
    // try to trim trailing semicolon
    if (objText.endsWith(';')) objText = objText.slice(0, -1);
    try {
      // run in a function to avoid leaking globals
      // eslint-disable-next-line no-new-func
      const fn = new Function('return (' + objText + ')');
      const val = fn();
      if (val && typeof val === 'object') return val;
    } catch (err) {
      // last resort 1: try a tolerant regex-based extractor for simple object literals
      try {
        function extractFlatFromObjectText(text) {
          const out = {};
          const stack = [];
          let i = 0;
          const len = text.length;
          function skipSpaces() { while (i < len && /\s/.test(text[i])) i++; }
          while (i < len) {
            skipSpaces();
            // detect closing brace
            if (text[i] === '}') { i++; if (stack.length) stack.pop(); skipSpaces(); if (text[i] === ',') i++; continue; }
            // read key (identifier or quoted)
            let key = null;
            if (text[i] === '"' || text[i] === "'") {
              const q = text[i++]; let buf = '';
              while (i < len) {
                if (text[i] === '\\') { buf += text[i] + (text[i+1]||''); i+=2; continue; }
                if (text[i] === q) { i++; break; }
                buf += text[i++];
              }
              key = buf;
            } else if (/[A-Za-z0-9_\-]/.test(text[i])) {
              let buf = '';
              while (i < len && /[A-Za-z0-9_\-]/.test(text[i])) buf += text[i++];
              key = buf;
            } else {
              // unknown token, skip
              i++; continue;
            }
            skipSpaces();
            if (text[i] === ':') i++; else { continue; }
            skipSpaces();
            // value can be string or object
            if (text[i] === '"' || text[i] === "'") {
              const q = text[i++]; let buf = '';
              while (i < len) {
                if (text[i] === '\\') { buf += text[i] + (text[i+1]||''); i+=2; continue; }
                if (text[i] === q) { i++; break; }
                buf += text[i++];
              }
              const path = stack.concat(key).join('.');
              out[path] = buf;
              // consume trailing comma
              skipSpaces(); if (text[i] === ',') i++;
              continue;
            } else if (text[i] === '{') {
              // nested object
              stack.push(key);
              i++; continue;
            } else {
              // skip until comma or closing brace for unknown values
              while (i < len && text[i] !== ',' && text[i] !== '}') i++;
              if (text[i] === ',') i++; else if (text[i] === '}') { if (stack.length) stack.pop(); i++; }
              continue;
            }
          }
          return out;
        }
        const flat = extractFlatFromObjectText(objText);
        if (Object.keys(flat).length) {
          // convert flat to nested object
          const root = {};
          for (const [p, v] of Object.entries(flat)) {
            const parts = p.split('.');
            let node = root;
            for (let j = 0; j < parts.length - 1; j++) { node[parts[j]] ||= {}; node = node[parts[j]]; }
            node[parts[parts.length - 1]] = v;
          }
          return root;
        }
      } catch (err2) {
        // give up
      }
    }
  }
  return null;
}

// Find a project root for a file by walking up until a package.json or tsconfig.json is found,
// or return the nearest apps/<name> or packages/<name> directory, otherwise repoRoot.
async function findProjectRoot(absPath) {
  let curr = path.dirname(path.resolve(absPath));
  const root = path.resolve(repoRoot);
  while (true) {
    try {
      if (await fileExists(path.join(curr, 'package.json'))) return curr;
      if (await fileExists(path.join(curr, 'tsconfig.json'))) return curr;
    } catch (err) {
      // ignore
    }
    const parent = path.dirname(curr);
    if (parent === curr) break;
    if (path.relative(root, curr) === '') break;
    curr = parent;
  }
  // fallback: if file sits under apps/<proj>/... or packages/<proj>/..., return that level
  const rel = path.relative(root, path.resolve(absPath));
  const parts = rel.split(path.sep);
  if (parts.length >= 2 && (parts[0] === 'apps' || parts[0] === 'packages')) {
    return path.join(root, parts[0], parts[1]);
  }
  return root;
}

async function collectSourceFiles(paths) {
  const exts = new Set(['.js', '.jsx', '.ts', '.tsx', '.astro', '.html']);
  const files = [];
  for (const p of paths) {
    const abs = path.resolve(p);
    if (!await fileExists(abs)) continue;
    const st = await fs.stat(abs);
    if (st.isDirectory()) {
      const stack = [abs];
      while (stack.length) {
        const dir = stack.pop();
        const entries = await fs.readdir(dir, { withFileTypes: true });
        for (const e of entries) {
          const full = path.join(dir, e.name);
          if (e.isDirectory()) {
            if (['node_modules','dist','target','.git'].includes(e.name)) continue;
            stack.push(full);
          } else if (e.isFile() && exts.has(path.extname(e.name))) files.push(full);
        }
      }
    } else if (st.isFile() && exts.has(path.extname(abs))) {
      files.push(abs);
    }
  }
  return files;
}

function flatten(obj, prefix = '') {
  const res = {};
  for (const k of Object.keys(obj)) {
    const val = obj[k];
    const key = prefix ? `${prefix}.${k}` : k;
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      Object.assign(res, flatten(val, key));
    } else {
      res[key] = val;
    }
  }
  return res;
}

function escapeForRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function readFileUtf8(p) {
  try { return await fs.readFile(p, 'utf8'); } catch { return null; }
}

async function searchKeyInFile(key, content) {
  // naive search: look for t('key') or t("key") or t(`key`) or ["key"] usages
  const results = [];
  const lines = content.split(/\r?\n/);
  const patterns = [
    new RegExp(`\\bt\\s*\\(\\s*(['\"])${escapeForRegex(key)}\\1`),
    new RegExp(escapeForRegex(key)) // fallback: any occurrence
  ];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const p of patterns) {
      if (p.test(line)) {
        results.push({ line: i + 1, code: line.trim() });
        break;
      }
    }
  }
  return results;
}

// Try to provide a precise AST-based extraction of static t('key') calls when
// @babel/parser is available. We import lazily so the script still runs without
// the dependency (it falls back to text-based search).
let babelParser = null;
async function tryLoadBabel() {
  if (babelParser !== null) return babelParser;
  try {
    // dynamic import so missing package won't crash at load time
    const mod = await import('@babel/parser');
    babelParser = mod;
    return babelParser;
  } catch (err) {
    babelParser = false;
    return false;
  }
}

function walkAst(node, cb) {
  if (!node || typeof node !== 'object') return;
  cb(node);
  for (const key of Object.keys(node)) {
    const child = node[key];
    if (Array.isArray(child)) {
      for (const c of child) walkAst(c, cb);
    } else if (child && typeof child.type === 'string') {
      walkAst(child, cb);
    }
  }
}

function extractStaticTCalls(ast) {
  const keys = new Set();
  walkAst(ast, (node) => {
    if (node.type === 'CallExpression') {
      const callee = node.callee;
      const isT = (callee && callee.type === 'Identifier' && callee.name === 't')
        || (callee && callee.type === 'MemberExpression' && callee.property && callee.property.name === 't');
      if (isT && node.arguments && node.arguments.length) {
        const a0 = node.arguments[0];
        if (a0) {
          if (a0.type === 'StringLiteral' || a0.type === 'Literal') {
            keys.add(a0.value);
          } else if (a0.type === 'TemplateLiteral' && a0.expressions.length === 0) {
            // static template literal
            const raw = a0.quasis.map(q => q.value.cooked).join('');
            keys.add(raw);
          }
        }
      }
    }
  });
  return keys;
}

async function main() {
  const args = parseArgs(argv);
  if (args.help) {
    console.log('Usage: node scripts/scan-translations.js --translations <path> --src <srcPath> --out <report.json>');
    process.exit(0);
  }

  // sensible defaults when nothing passed
  const defaultTransDirs = ['apps/heavy/src/i18n', 'apps/light/src/i18n', 'apps/light-solid/src/i18n'];
  const defaultSrcDirs = ['apps', 'packages'];

  const transPaths = args.translations.length ? args.translations : defaultTransDirs;
  const srcPaths = args.src.length ? args.src : defaultSrcDirs;

  // If running in CI mode and no explicit fail thresholds provided, apply sensible defaults
  if (args.ci) {
    const noneProvided = (typeof args.failUnused !== 'number') && (typeof args.failDuplicates !== 'number') && (typeof args.failMissing !== 'number');
    if (noneProvided) {
      // default targets before failing in CI — tweak as needed
      args.failUnused = 10;
      args.failDuplicates = 20;
      args.failMissing = 0;
      console.log('CI mode: no --fail-* thresholds provided — applying defaults: --fail-unused=10 --fail-duplicates=20 --fail-missing=0');
    }
  }

  console.log('Collecting translation files from', transPaths);
  const transFiles = await collectTranslationFiles(transPaths);
  if (!transFiles.length) console.warn('No translation files found with provided paths');

  // Group translations by project
  const projects = {}; // projRel -> { root, files: { relPath: flat } }
  for (const f of transFiles) {
    try {
      const parsed = await parseTranslationFile(f);
      if (!parsed) {
        console.warn('Failed to parse', f);
        continue;
      }
      const rel = path.relative(repoRoot, f);
      const projRoot = await findProjectRoot(f);
      const projRel = path.relative(repoRoot, projRoot) || '.';
      projects[projRel] ||= { root: projRoot, files: {} };

      // Handle special cases:
      // - files that export a simple language map (e.g. `export const languages = { en: 'English', ... }`) -> skip
      // - files that export per-locale objects (e.g. routes.ts: { en: {...}, fr: {...} }) -> expand into per-locale pseudo-files rel#en
      // Handle nested ui: { en: {...}, fr: {...} } common in Astro apps (apps/light/src/i18n/ui.ts)
      if (parsed && parsed.ui && typeof parsed.ui === 'object') {
        const uiObj = parsed.ui;
        const keys = Object.keys(uiObj);
        const looksLikeLocales = keys.length && keys.every(k => /^[a-z]{2,3}$/i.test(k));
        if (looksLikeLocales) {
          for (const locale of keys) {
            const inner = uiObj[locale];
            if (inner && typeof inner === 'object') {
              const flat = flatten(inner);
              const pseudo = `${rel}#ui#${locale}`;
              projects[projRel].files[pseudo] = flat;
            }
          }
          // also skip adding the rest of the file as generic translations
          // but we still want to capture other top-level locals like routes if present (handled below)
        }
      }

      const keys = Object.keys(parsed || {});
      const looksLikeLocales = keys.length && keys.every(k => /^[a-z]{2,3}$/i.test(k));
      if (looksLikeLocales) {
        // check value types
        const allStrings = keys.every(k => typeof parsed[k] === 'string');
        const allObjects = keys.every(k => parsed[k] && typeof parsed[k] === 'object' && !Array.isArray(parsed[k]));
        if (allStrings) {
          // this is likely a language label map (languages). Skip it as translation content.
          console.log('Skipping language label map (not translation content):', rel);
          continue;
        }
        if (allObjects) {
          // expand into per-locale pseudo-files so they are treated like locale files
          for (const locale of keys) {
            const inner = parsed[locale];
            const flat = flatten(inner);
            const pseudo = `${rel}#${locale}`;
            projects[projRel].files[pseudo] = flat;
          }
          continue;
        }
      }

      // default: flatten and add as a single translation file
      const flat = flatten(parsed);
      projects[projRel].files[rel] = flat;
    } catch (err) {
      console.warn('Failed to parse', f, err.message);
    }
  }

  console.log('Collecting source files from', srcPaths);
  const srcFiles = await collectSourceFiles(srcPaths);
  console.log('Found', srcFiles.length, 'source files');

  // Build per-project keyUsage and duplicates
  const projectsResult = {}; // projRel -> { keyUsage, duplicates, localeMap }
  const keyDefinedInProjects = {}; // key -> [projRel]
  for (const [projRel, pj] of Object.entries(projects)) {
    const keyUsage = {};
    for (const [file, map] of Object.entries(pj.files)) {
      for (const key of Object.keys(map)) {
        if (!keyUsage[key]) keyUsage[key] = { key, translations: {}, occurrences: [] };
        keyUsage[key].translations[file] = map[key];
        (keyDefinedInProjects[key] ||= new Set()).add(projRel);
      }
    }
    // duplicates per project
    const duplicates = [];
    for (const [file, map] of Object.entries(pj.files)) {
      const valueToKeys = {};
      for (const [k, v] of Object.entries(map)) {
        const str = String(v ?? '');
        (valueToKeys[str] ||= []).push(k);
      }
      for (const [val, keys] of Object.entries(valueToKeys)) {
        if (keys.length > 1) duplicates.push({ file, value: val, keys });
      }
    }
    // locale map per project
    const localeMap = {};
    for (const [file, map] of Object.entries(pj.files)) {
      const base = path.basename(file, path.extname(file));
      const locale = base;
      localeMap[locale] ||= { files: [], keys: new Set() };
      localeMap[locale].files.push(file);
      Object.keys(map).forEach(k => localeMap[locale].keys.add(k));
    }
    projectsResult[projRel] = { keyUsage, duplicates, localeMap, files: pj.files, root: pj.root };
  }

  // Search usages (prefer AST-based detection if available)
  const hasBabel = await tryLoadBabel();
  const usePrefix = args.prefix !== false; // enabled by default unless --no-prefix
  const heuristicUsed = {}; // key -> {file,line,code}
  for (const srcFile of srcFiles) {
    const content = await readFileUtf8(srcFile);
    if (content === null) continue;

    let keysFound = new Set();
    if (hasBabel) {
      try {
        const ast = hasBabel.parse(content, { sourceType: 'module', plugins: ['typescript', 'jsx'] });
        const extracted = extractStaticTCalls(ast);
        extracted.forEach(k => keysFound.add(k));
      } catch (err) {
        // parsing failed for this file — fall back to text search
      }
    }

    const occProjRoot = await findProjectRoot(srcFile);
    const occProjRel = path.relative(repoRoot, occProjRoot) || '.';

    // Helper to record occurrence into the proper project's keyUsage if the key is defined there
    const recordOcc = (key, o) => {
      const projectsDefined = keyDefinedInProjects[key];
      if (!projectsDefined) return;
      for (const pr of Array.from(projectsDefined)) {
        if (pr !== occProjRel) continue; // only attach to same project
        const pu = projectsResult[pr];
        if (!pu) continue;
        if (pu.keyUsage[key]) pu.keyUsage[key].occurrences.push({ file: path.relative(repoRoot, srcFile), line: o.line, code: o.code });
      }
    };

    if (keysFound.size) {
      for (const key of keysFound) {
        const occs = await searchKeyInFile(key, content);
        if (occs.length) {
          for (const o of occs) recordOcc(key, o);
        }
      }
    } else {
      // exhaustive: check all known keys
      for (const key of Object.keys(keyDefinedInProjects)) {
        const occs = await searchKeyInFile(key, content);
        if (occs.length) {
          for (const o of occs) recordOcc(key, o);
        }
      }
    }
  }

  // Prefix heuristics per project: for keys that still have no occurrences, mark used if
  // any source contains a prefix such as "home." which indicates computed keys
  if (usePrefix) {
    for (const [pr, pu] of Object.entries(projectsResult)) {
      const keysNoOcc = Object.keys(pu.keyUsage).filter(k => pu.keyUsage[k].occurrences.length === 0);
      if (!keysNoOcc.length) continue;
      for (const srcFile of srcFiles) {
        const content = await readFileUtf8(srcFile);
        if (content === null) continue;
        // only consider heuristic matches that are in the same project as the source file
        const occProjRoot = await findProjectRoot(srcFile);
        const occProjRel = path.relative(repoRoot, occProjRoot) || '.';
        if (occProjRel !== pr) continue;
        for (const key of keysNoOcc) {
          if (heuristicUsed[key]) continue;
          const parts = key.split('.');
          while (parts.length > 1) {
            parts.pop();
            const prefix = parts.join('.') + '.';
            if (content.includes(prefix)) {
              const lines = content.split(/\r?\n/);
              const idx = lines.findIndex(l => l.includes(prefix));
              heuristicUsed[key] = { file: path.relative(repoRoot, srcFile), line: idx >= 0 ? idx + 1 : 0, reason: 'prefix:' + prefix };
              break;
            }
          }
        }
      }
      // attach heuristic occurrences to project keyUsage
      for (const [k, v] of Object.entries(heuristicUsed)) {
        if (pu.keyUsage[k] && pu.keyUsage[k].occurrences.length === 0) {
          pu.keyUsage[k].occurrences.push({ file: v.file, line: v.line, code: `heuristic match (${v.reason})` });
        }
      }
    }
  }

  // Build per-project unused arrays
  const projectsReport = {};
  for (const [pr, pu] of Object.entries(projectsResult)) {
    const unused = [];
    for (const [k, info] of Object.entries(pu.keyUsage)) {
      if (!info.occurrences.length) unused.push({ key: k, translations: info.translations });
    }
    // missing keys per project
    const allKeys = new Set(Object.keys(pu.keyUsage));
    const missing = {};
    for (const [locale, info] of Object.entries(pu.localeMap)) {
      const miss = [];
      for (const k of allKeys) if (!info.keys.has(k)) miss.push(k);
      if (miss.length) missing[locale] = miss;
    }
    projectsReport[pr] = { root: pu.root, files: pu.files, unused, duplicates: pu.duplicates, missing };
  }

  // Build overall summary and assemble final report with per-project sections
  const overallKeysCount = Object.values(projectsResult).reduce((s, p) => s + Object.keys(p.keyUsage).length, 0);
  const report = { summary: { translationsFiles: transFiles.length, srcFiles: srcFiles.length, keys: overallKeysCount }, projects: projectsReport };

  // Determine reporting root (paths in report will be relative to this)
  const reportRoot = args.root ? path.resolve(args.root) : (args.translations && args.translations.length ? path.resolve(args.translations[0]) : repoRoot);

  // Prepare output paths under scripts/output
  const outputDir = path.join(repoRoot, 'scripts', 'output');
  await fs.mkdir(outputDir, { recursive: true });
  const outJson = args.out ? path.resolve(args.out) : path.join(outputDir, 'i18n-report.json');
  const outHtml = args.out ? path.resolve(args.out.replace(/\.json$/,'') + '.html') : path.join(outputDir, 'i18n-report.html');

  // Make paths in report relative to each project's root (and also include project root info)
  for (const [pr, pdata] of Object.entries(report.projects)) {
    const projRoot = projects[pr] ? projects[pr].root : pdata.root;
    const makeRelProj = (p) => path.relative(projRoot, path.resolve(repoRoot, p));
    // rewrite occurrence paths inside each project's unused/duplicates/missing data
    if (pdata.unused) pdata.unused.forEach(u => { if (u.translations) {
      const t = {};
      for (const [f, v] of Object.entries(u.translations)) t[makeRelProj(f)] = v;
      u.translations = t;
    }});
    if (pdata.duplicates) pdata.duplicates.forEach(d => { d.file = makeRelProj(d.file); });
    if (pdata.missing) {
      // missing keys are just keys; no path rewrite needed
    }
    // rewrite file keys map
    const filesRel = {};
    for (const [f, map] of Object.entries(pdata.files)) filesRel[makeRelProj(f)] = map;
    pdata.files = filesRel;
  }

  await fs.writeFile(outJson, JSON.stringify(report, null, 2), 'utf8');
  console.log('Wrote report to', path.relative(repoRoot, outJson));

  // Also generate a simple interactive HTML report in the scripts/output folder for convenience
  try {
  const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>i18n Report</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  :root{--bg:#0f172a;--card:#0b1220;--muted:#94a3b8;--accent:#60a5fa;--accent-2:#7c3aed}
  body{font-family:Inter,system-ui,Arial,Helvetica,sans-serif;background:linear-gradient(180deg,var(--bg),#071025);color:#e6eef8;margin:0;padding:24px}
  .wrap{max-width:1100px;margin:0 auto}
  header{display:flex;align-items:center;gap:12px}
  h1{margin:0;font-size:20px}
  .meta{color:var(--muted);font-size:13px}
  .card{background:linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01));border:1px solid rgba(255,255,255,0.04);padding:14px;border-radius:10px;margin-top:14px}
  table{width:100%;border-collapse:collapse;margin-top:8px}
  th,td{padding:8px;border-bottom:1px dashed rgba(255,255,255,0.03);vertical-align:top;font-family:monospace;font-size:13px}
  th{color:var(--muted);text-align:left}
  code{background:rgba(255,255,255,0.02);padding:3px 6px;border-radius:6px;color:#dbeafe}
  pre{background:rgba(255,255,255,0.02);padding:6px;border-radius:6px;white-space:pre-wrap;margin:0}
  .small{font-size:13px;color:var(--muted)}
  .badge{display:inline-block;background:rgba(255,255,255,0.03);padding:6px 8px;border-radius:999px;font-size:12px;margin-right:8px}
</style>
</head>
<body>
<div class="wrap">
<header><h1>i18n Report</h1><div class="meta">Generated: ${new Date().toISOString()}</div></header>
<div class="small">Scanned: ${transFiles.length} translation files · ${srcFiles.length} source files · ${overallKeysCount} keys</div>
<div class="small">Report root: ${(() => { const r = path.relative(repoRoot, reportRoot); return r || reportRoot; })()}</div>

<div id="projects"></div>

<script>
const report = ${JSON.stringify(report)};
const reportRootAbs = ${JSON.stringify(reportRoot)};
const useVscode = ${args.vscode ? 'true' : 'false'};
function renderProject(projKey, proj) {
  const section = document.createElement('section'); section.className='card';
  const details = document.createElement('details'); details.open = true;
  const summary = document.createElement('summary'); summary.innerText = projKey + ' — ' + (proj.root || ''); summary.style.fontSize = '16px'; summary.style.fontWeight = '600'; details.appendChild(summary);
  const meta = document.createElement('div'); meta.className='small'; meta.innerText = 'Files: ' + Object.keys(proj.files).length; details.appendChild(meta);
  const safe = encodeURIComponent(projKey);

  // Unused section (foldable)
  const dUnused = document.createElement('details'); dUnused.className='card'; const sUnused = document.createElement('summary'); sUnused.innerText='Unused keys'; dUnused.appendChild(sUnused); const udiv = document.createElement('div'); udiv.id = 'unused-'+safe; dUnused.appendChild(udiv); details.appendChild(dUnused);

  // Duplicates section (foldable)
  const dDups = document.createElement('details'); dDups.className='card'; const sDups = document.createElement('summary'); sDups.innerText='Duplicated values'; dDups.appendChild(sDups); const ddiv = document.createElement('div'); ddiv.id='dups-'+safe; dDups.appendChild(ddiv); details.appendChild(dDups);

  // Missing section (foldable)
  const dMissing = document.createElement('details'); dMissing.className='card'; const sMissing = document.createElement('summary'); sMissing.innerText='Missing keys per locale'; dMissing.appendChild(sMissing); const mdiv = document.createElement('div'); mdiv.id='missing-'+safe; dMissing.appendChild(mdiv); details.appendChild(dMissing);

  section.appendChild(details);
  return section;
}
function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') }
function renderList(containerId, items){
  const c = document.getElementById(containerId);
  if(!items || !items.length){ c.innerText='Empty'; return }
  const table=document.createElement('table');
  const thead=document.createElement('thead'); thead.innerHTML='<tr><th>Key</th><th>Details</th></tr>'; table.appendChild(thead);
  const tbody=document.createElement('tbody');
  items.forEach(function(it){ const r=document.createElement('tr');
    const translationsHtml = Object.entries(it.translations || {}).map(function(kv){ return '<div><strong>'+escapeHtml(kv[0])+'</strong>: <pre>'+escapeHtml(String(kv[1]))+'</pre></div>'; }).join('');
    const occHtml = (it.occurrences || []).map(function(o){
      const fileRel = escapeHtml(o.file);
      const fileDisplay = '<div class="small">'+fileRel+':'+o.line+'</div>';
      if(useVscode){
        const abs = encodeURI(reportRootAbs + '/' + o.file);
        const href = 'vscode://file/' + abs + ':' + o.line;
        return '<div><a href="'+href+'">Open in VS Code</a> ' + fileDisplay + '</div>';
      }
      return fileDisplay;
    }).join('');
    const details = translationsHtml + '<div>' + occHtml + '</div>';
    r.innerHTML='<td><code>'+escapeHtml(it.key)+'</code></td><td>'+details+'</td>'; tbody.appendChild(r);
  });
  table.appendChild(tbody); c.appendChild(table);
}

function renderDuplicates(containerId, items) {
  const c = document.getElementById(containerId);
  if (!items || !items.length) { c.innerText = 'Empty'; return }
  items.forEach(function(d){ const el=document.createElement('div'); el.innerHTML='<div class="small"><strong>'+escapeHtml(d.file)+'</strong></div><div><code>'+escapeHtml(d.value)+'</code> -> '+escapeHtml(d.keys.join(', '))+'</div>'; c.appendChild(el); });
}

  const projectsContainer = document.getElementById('projects');
  for (const pr of Object.keys(report.projects)) {
    const proj = report.projects[pr];
    const section = renderProject(pr, proj);
    projectsContainer.appendChild(section);
  const safe = encodeURIComponent(pr);
    const uid = 'unused-'+safe;
    const did = 'dups-'+safe;
    const mid = 'missing-'+safe;
    // render unused (renderList handles Empty)
    renderList(uid, proj.unused);
    // render duplicates
    renderDuplicates(did, proj.duplicates);
    // render missing
    const missc = document.getElementById(mid);
    if (proj.missing && Object.keys(proj.missing).length) {
      for(const l of Object.keys(proj.missing)){
        const h=document.createElement('h4'); h.innerText=l; missc.appendChild(h);
        const ul=document.createElement('ul'); proj.missing[l].forEach(function(k){ const li=document.createElement('li'); li.innerHTML='<code>'+escapeHtml(k)+'</code>'; ul.appendChild(li); }); missc.appendChild(ul);
      }
    } else {
      missc.innerText = 'Empty';
    }
  }
</script>
</div>
</body>
</html>`;
    await fs.writeFile(outHtml, html, 'utf8');
    console.log('Wrote html report to', path.relative(repoRoot, outHtml));

    // Auto-open only if requested via --open
    if (args.open) {
      try {
        const { exec } = await import('child_process');
        const platform = process.platform;
        const openCmd = platform === 'darwin' ? 'open' : platform === 'win32' ? 'start' : 'xdg-open';
        exec(`${openCmd} "${outHtml}"`, (err) => {
          if (err) console.log('Could not open browser automatically. Open the file manually:', path.relative(reportRoot, outHtml));
        });
      } catch (err) {
        console.log('Open attempt failed. File available at:', path.relative(reportRoot, outHtml));
      }
    } else {
      console.log('Open the report at:', path.relative(reportRoot, outHtml));
    }
  } catch (err) {
    // non-critical
  }

  // Print a short readable report (aggregate + per-project)
  // Summary and optional CI thresholds
  const totalKeys = overallKeysCount;
  const unusedCount = Object.values(projectsReport).reduce((s, p) => s + (p.unused ? p.unused.length : 0), 0);
  const dupCount = Object.values(projectsReport).reduce((s, p) => s + (p.duplicates ? p.duplicates.length : 0), 0);
  const missingCount = Object.values(projectsReport).reduce((s, p) => s + (p.missing ? Object.values(p.missing).reduce((ss, arr) => ss + arr.length, 0) : 0), 0);

  if (args.summary) {
    console.log(`Translation files: ${transFiles.length}`);
    console.log(`Source files scanned: ${srcFiles.length}`);
    console.log(`Total keys: ${totalKeys}`);
    console.log(`Unused keys: ${unusedCount}`);
    console.log(`Duplicated values: ${dupCount}`);
    console.log(`Missing keys (sum across locales): ${missingCount}`);
  } else {
    console.log('\n=== Translation Scan Report ===');
    console.log('Translation files:', transFiles.length);
    console.log('Source files scanned:', srcFiles.length);
    console.log('Total keys:', totalKeys);
    console.log('\n-- Aggregated counts --');
    console.log('Unused keys:', unusedCount);
    console.log('Duplicated values:', dupCount);
    console.log('Missing keys (sum across locales):', missingCount);

    // Print per-project details (unused + duplicates)
    for (const [pr, p] of Object.entries(projectsReport)) {
      console.log('\n== Project:', pr, '==');
      console.log('Files:', Object.keys(p.files).length);
      console.log('-- Unused keys --');
      if (!p.unused || !p.unused.length) console.log('None');
      else {
        for (const u of p.unused.slice(0, 200)) {
          console.log('-', u.key, '=>', Object.values(u.translations).map(v => JSON.stringify(v)).join(' | '));
        }
      }
      console.log('-- Duplicated values --');
      if (!p.duplicates || !p.duplicates.length) console.log('None');
      else {
        for (const d of p.duplicates.slice(0, 200)) {
          console.log(`In ${d.file}: value=${JSON.stringify(d.value)} used by keys: ${d.keys.join(', ')}`);
        }
      }
    }

    console.log('\nDone');
  }

  // CI fail thresholds
  const failures = [];
  if (typeof args.failUnused === 'number' && unusedCount > args.failUnused) failures.push(`unused keys (${unusedCount}) > ${args.failUnused}`);
  if (typeof args.failDuplicates === 'number' && dupCount > args.failDuplicates) failures.push(`duplicates (${dupCount}) > ${args.failDuplicates}`);
  if (typeof args.failMissing === 'number' && missingCount > args.failMissing) failures.push(`missing (${missingCount}) > ${args.failMissing}`);
  if (failures.length) {
    console.error('CI thresholds exceeded:', failures.join('; '));
    if (args.ci) process.exit(2);
  }
}

main().catch(err => { console.error(err); process.exit(1); });
