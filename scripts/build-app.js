#!/usr/bin/env bun
/**
 * Build one deployable app and only what it needs.
 *
 *   bun scripts/build-app.js <workspace...> [--dry-run]
 *   bun scripts/build-app.js --all [--dry-run]     (what `bun run build` does)
 *
 * The root `build` script builds every workspace, which is right on a laptop and
 * wrong in a deploy container: it reaches for cargo (apps/terminal) and for a
 * root `.env` that a host does not have. A container wants one app and the
 * packages beneath it.
 *
 * The order is derived from each workspace's own `package.json` rather than
 * hard-coded here, so adding a deployable app to a project built on this
 * template needs no change to this file — declare its workspace dependencies
 * and it falls out of the graph.
 *
 * Generic on purpose: this file carries no knowledge of any particular app, so
 * it survives `git merge template/main`.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/**
 * Every workspace, keyed by package name.
 *
 * Only the one-level `packages/*` shape package-manager workspaces actually use here is
 * expanded; a deeper glob would need a matcher, and inventing one for a case
 * this repo does not have is how generic helpers rot.
 */
function loadWorkspaces(rootPkg) {
  const found = new Map();
  for (const pattern of rootPkg.workspaces ?? []) {
    const [parent, leaf] = pattern.split("/");
    if (leaf !== "*") {
      console.error(`build-app: unsupported workspace pattern "${pattern}" (expected "dir/*")`);
      process.exit(1);
    }
    const parentDir = path.join(repoRoot, parent);
    if (!fs.existsSync(parentDir)) continue;
    for (const entry of fs.readdirSync(parentDir)) {
      const manifest = path.join(parentDir, entry, "package.json");
      if (!fs.existsSync(manifest)) continue;
      const pkg = readJson(manifest);
      if (!pkg.name) continue;
      found.set(pkg.name, { name: pkg.name, dir: entry, pkg });
    }
  }
  return found;
}

/** Workspace dependencies only — anything published to a registry is npm's job. */
function internalDeps(ws, workspaces) {
  const all = {
    ...(ws.pkg.dependencies ?? {}),
    ...(ws.pkg.devDependencies ?? {}),
    ...(ws.pkg.peerDependencies ?? {}),
  };
  return Object.keys(all).filter((dep) => dep !== ws.name && workspaces.has(dep));
}

/**
 * Depth-first post-order, so a workspace is emitted only after everything it
 * depends on. `visiting` catches a cycle and names it rather than overflowing
 * the stack, which is the difference between a fixable error and a mystery.
 */
function resolveOrder(targets, workspaces) {
  const order = [];
  const done = new Set();
  const visiting = new Set();

  function visit(name, trail) {
    if (done.has(name)) return;
    if (visiting.has(name)) {
      console.error(`build-app: dependency cycle: ${[...trail, name].join(" -> ")}`);
      process.exit(1);
    }
    visiting.add(name);
    for (const dep of internalDeps(workspaces.get(name), workspaces)) {
      visit(dep, [...trail, name]);
    }
    visiting.delete(name);
    done.add(name);
    order.push(name);
  }

  for (const target of targets) visit(target, []);
  return order;
}

/**
 * How to build a workspace.
 *
 * A root `build:<dir>` wins when it exists, because those scripts already carry
 * knowledge the workspace's own `build` does not — `build:ui` runs the icon
 * codegen first and knows the directory `ui` is the package `@galaxy/ui`, and
 * `build:extension` builds four browsers rather than one. Reusing that
 * convention keeps app-specific detail in the root manifest where a project can
 * edit it, instead of in this file where it would be merge-conflict fodder.
 */
function buildCommand(ws, rootPkg) {
  const byDir = `build:${ws.dir}`;
  // The lockfile decides the package manager, so this keeps working for a repo
  // that has not migrated to bun yet.
  const useBun = fs.existsSync(path.join(repoRoot, "bun.lock"));
  if (rootPkg.scripts?.[byDir]) {
    return useBun ? ["bun", ["run", byDir]] : ["npm", ["run", byDir]];
  }
  if (ws.pkg.scripts?.build) {
    return useBun
      ? ["bun", ["run", "--filter", ws.name, "build"]]
      : ["npm", ["run", "build", "-w", ws.name]];
  }
  return null; // e.g. a package consumed as raw source, with nothing to build
}

function main() {
  const argv = process.argv.slice(2);
  const dryRun = argv.includes("--dry-run");
  const all = argv.includes("--all");
  const unknownFlags = argv.filter((arg) => arg.startsWith("-") && arg !== "--dry-run" && arg !== "--all");
  if (unknownFlags.length > 0) {
    console.error(`build-app: unknown option ${unknownFlags.join(", ")} (use --all, --dry-run)`);
    process.exit(1);
  }

  const rootPkg = readJson(path.join(repoRoot, "package.json"));
  const workspaces = loadWorkspaces(rootPkg);
  // --all keeps the workspace declaration order (packages before apps); the
  // graph still moves every dependency ahead of its dependents.
  const requested = all ? [...workspaces.keys()] : argv.filter((arg) => !arg.startsWith("-"));

  if (requested.length === 0) {
    console.error("build-app: name at least one workspace to build.\n");
    console.error(`Available: ${[...workspaces.keys()].sort().join(", ")}`);
    process.exit(1);
  }

  // Accept the directory name too — `light` and `ui` are what people type, and
  // `ui` is not even the package name.
  const targets = requested.map((name) => {
    if (workspaces.has(name)) return name;
    const byDir = [...workspaces.values()].find((ws) => ws.dir === name);
    if (byDir) return byDir.name;
    console.error(`build-app: unknown workspace "${name}".\n`);
    console.error(`Available: ${[...workspaces.keys()].sort().join(", ")}`);
    process.exit(1);
  });

  const order = resolveOrder(targets, workspaces);
  const steps = order
    .map((name) => ({ ws: workspaces.get(name), command: buildCommand(workspaces.get(name), rootPkg) }))
    .filter((step) => step.command !== null);

  if (dryRun) {
    console.log(`build-app: ${targets.join(", ")}\n`);
    for (const { ws, command } of steps) {
      console.log(`  ${ws.name.padEnd(12)} ${command[0]} ${command[1].join(" ")}`);
    }
    const skipped = order.filter((name) => !steps.some((s) => s.ws.name === name));
    if (skipped.length > 0) console.log(`\n  nothing to build: ${skipped.join(", ")}`);
    return;
  }

  // Fan the root .env out to the workspaces, but only when there is one. On a
  // host there never is — the environment comes from the platform — and
  // sync-env exits 1 rather than shrugging, which would fail the build for a
  // step that had nothing to contribute.
  if (fs.existsSync(path.join(repoRoot, ".env"))) {
    execFileSync(process.execPath, ["scripts/sync-env.js"], { cwd: repoRoot, stdio: "inherit" });
  }

  for (const { ws, command } of steps) {
    console.log(`\nbuild-app: ${ws.name}`);
    execFileSync(command[0], command[1], { cwd: repoRoot, stdio: "inherit" });
  }
}

main();
