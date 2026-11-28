#!/usr/bin/env bun
/*
sync-env.js
Copy only required env keys from repo root .env into workspace/package .env files.

Behavior:
- Reads repository root .env and parses key=value lines (ignores comments and blank lines)
- Reads `workspaces` from root package.json (supports simple globs like "packages/*")
- For each discovered workspace directory, scans textual files for occurrences of each key name
(searches only common source file extensions to avoid binaries)
- Writes a .env file into the workspace directory containing only the keys used there
(skips writing if there would be no keys)

Usage: run from repo root: `bun scripts/sync-env.js` or `bun run generate:env`
*/

import fs from "fs";
import path from "path";

function parseDotEnv(content) {
  const lines = content.split(/\r?\n/);
  const map = new Map();
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const key = t.slice(0, eq).trim();
    const val = t.slice(eq + 1);
    map.set(key, val);
  }
  return map;
}

function listWorkspaceDirs(workspacePatterns) {
  const dirs = new Set();
  for (const pattern of workspacePatterns) {
    if (!pattern.includes('*')) {
      const full = path.resolve(pattern);
      if (fs.existsSync(full) && fs.statSync(full).isDirectory()) dirs.add(full);
      continue;
    }
    const idx = pattern.indexOf('*');
    const base = pattern.slice(0, idx);
    const baseFull = path.resolve(base);
    if (!fs.existsSync(baseFull)) continue;
    const entries = fs.readdirSync(baseFull, { withFileTypes: true });
    for (const ent of entries) {
      if (ent.isDirectory()) {
        dirs.add(path.join(baseFull, ent.name));
      }
    }
  }
  return Array.from(dirs);
}

function scanFilesForKeys(dir, keys) {
  const exts = new Set(['.js', '.ts', '.tsx', '.jsx', '.rs', '.astro', '.html', '.css', '.json', '.mjs']);
  // Build output and generated native projects would only slow the scan down
  // and match keys that were inlined into bundles.
  const skipDirs = new Set(['node_modules', 'dist', '.git', '.output', '.wxt', '.vite', '.vinxi', '.nitro', 'target', 'gen', 'bin']);
  const found = new Set();

  function walk(d) {
    const entries = fs.readdirSync(d, { withFileTypes: true });
    for (const e of entries) {
      if (skipDirs.has(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        walk(p);
        continue;
      }
      const ext = path.extname(e.name).toLowerCase();
      if (!exts.has(ext)) continue;
      let txt;
      try {
        txt = fs.readFileSync(p, 'utf8');
      } catch (err) {
        continue;
      }
      for (const k of keys) {
        if (found.has(k)) continue;
        if (txt.includes(k)) found.add(k);
      }
    }
  }
  
  try {
    walk(dir);
  } catch (e) {
    // ignore
  }
  return found;
}

function writeDotEnv(targetDir, entries) {
  const lines = [];
  for (const [k, v] of entries) {
    lines.push(`${k}=${v}`);
  }
  const content = lines.join('\n') + '\n';
  const target = path.join(targetDir, '.env');
  // avoid overwriting if content identical
  if (fs.existsSync(target)) {
    const existing = fs.readFileSync(target, 'utf8');
    if (existing === content) return false;
  }
  fs.writeFileSync(target, content, 'utf8');
  return true;
}

function main() {
  const repoRoot = process.cwd();
  const rootEnvPath = path.join(repoRoot, '.env');
  if (!fs.existsSync(rootEnvPath)) {
    console.error('Root .env not found at', rootEnvPath);
    process.exit(1);
  }
  const rootEnv = parseDotEnv(fs.readFileSync(rootEnvPath, 'utf8'));
  if (rootEnv.size === 0) {
    console.log('No keys in root .env');
    return;
  }
  
  const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
  const workspaces = pkg.workspaces || [];
  if (!workspaces.length) {
    console.log('No workspaces defined in package.json');
    return;
  }
  
  const workspaceDirs = listWorkspaceDirs(workspaces);
  const argv = process.argv.slice(2);
  const forceUseRoot = argv.includes('--use-root');
  
  console.log(`Found ${workspaceDirs.length} workspace directories`);
  
  const keys = Array.from(rootEnv.keys());
  const serverOnlyKeys = new Set(['SUPABASE_SECRET_KEY']);
  for (const wd of workspaceDirs) {
    const relativeWorkspace = path.relative(repoRoot, wd);
    // scan only if package.json or src exists
    const marker = path.join(wd, 'package.json');
    if (!fs.existsSync(marker) && !fs.existsSync(path.join(wd, 'src'))) continue;
    const found = scanFilesForKeys(wd, keys);
    if (found.size === 0) {
      // remove existing .env if present? we'll leave it alone to avoid data loss
      console.log(`[SKIP] ${path.relative(repoRoot, wd)} — no keys used`);
      continue;
    }
    
    // If workspace contains an env.example, prefer its keys (more reliable)
    const examplePaths = [path.join(wd, '.env.example'), path.join(wd, 'env.example')];
    let usedKeys = null;
    let usedFromExample = false;
    for (const ex of examplePaths) {
      if (fs.existsSync(ex) && fs.statSync(ex).isFile()) {
        try {
          const exMap = parseDotEnv(fs.readFileSync(ex, 'utf8'));
          usedKeys = Array.from(exMap.keys());
          usedFromExample = true;
          console.log(`[INFO] Using env.example for ${path.relative(repoRoot, wd)}`);
        } catch (err) {
          // ignore parse errors and fall back
        }
        break;
      }
    }
    
    // If there's no env.example or user forced root-based behavior, fall back to scanning files
    if (!usedKeys || forceUseRoot) {
      const found = scanFilesForKeys(wd, keys);
      if (found.size === 0) {
        console.log(`[SKIP] ${path.relative(repoRoot, wd)} — no keys used`);
        continue;
      }
      usedKeys = Array.from(found);
    }
    
    // Build entries: prefer value from root .env; if missing and the source was env.example, use KEY=KEY default
    const entries = new Map();
    for (const k of usedKeys) {
      if (serverOnlyKeys.has(k) && relativeWorkspace !== path.join('apps', 'server')) {
        continue;
      }
      const val = rootEnv.has(k) ? rootEnv.get(k) : (usedFromExample ? k : undefined);
      if (typeof val !== 'undefined') entries.set(k, val);
    }
    
    if (entries.size === 0) {
      console.log(`[SKIP] ${path.relative(repoRoot, wd)} — no keys to write after resolving values`);
      continue;
    }
    
    const changed = writeDotEnv(wd, entries);
    console.log(`${changed ? '[WRITE]' : '[OK]   '} ${relativeWorkspace} — keys: ${Array.from(entries.keys()).join(', ')}`);
  }
}

main();
