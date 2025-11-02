#!/usr/bin/env node
import { execSync } from "child_process";
import fs from "fs";

function run(cmd, silent = false) {
  try {
    if (!silent) console.log(`> ${cmd}`);
    return execSync(cmd, { stdio: silent ? "pipe" : "inherit" }).toString().trim();
  } catch (err) {
    if (silent) throw err;
    console.error(`\n❌ Command failed: ${cmd}`);
    console.error(err.message);
    process.exit(1);
  }
}

function logSection(title) {
  console.log(`\n✨ ${title}`);
  console.log("──────────────────────────────");
}

// ----------------- Parsing CLI Arguments -----------------
const repoUrl = process.argv[2];
const prefix = process.argv[3];

let branch = "main"; // default branch
let remoteName = "template-remote";
let initMode = false;
let fetchOnlyMode = false;

for (let i = 4; i < process.argv.length; i++) {
  const arg = process.argv[i];

  if (arg === "--remote" && process.argv[i + 1]) {
    remoteName = process.argv[i + 1];
    i++;
  } else if (arg === "--init") {
    initMode = true;
  } else if (arg === "--fetch") {
    fetchOnlyMode = true;
  } else if (!arg.startsWith("--")) {
    branch = arg;
  }
}

if (!repoUrl || !prefix) {
  console.error("\n❌ Missing required arguments.\n");
  console.log("Usage:");
  console.log("  npm run update-template -- <repo-url> <target-path> [branch] [--init|--fetch] [--remote <name>]");
  console.log("\nExamples:");
  console.log("  npm run update-template -- https://github.com/kiliannnnn/astronomia.git apps/light");
  console.log("  npm run update-template -- https://github.com/kiliannnnn/astronomia.git apps/light main --remote astronomia");
  console.log("  npm run update-template -- https://github.com/kiliannnnn/astronomia.git apps/light --fetch\n");
  process.exit(1);
}

// ----------------- Main Script -----------------
console.log("\n🌌 Galaxy Template Updater");
console.log("==============================");
console.log(`🔧 Repo:   ${repoUrl}`);
console.log(`📂 Target: ${prefix}`);
console.log(`🌿 Branch: ${branch}`);
console.log(`🛰️  Remote: ${remoteName}`);

// Check or add remote
const remotes = run("git remote", true).split("\n");
if (!remotes.includes(remoteName)) {
  logSection(`Adding remote '${remoteName}'`);
  run(`git remote add ${remoteName} ${repoUrl}`);
}

// Fetch latest changes
logSection("Fetching latest changes");
run(`git fetch ${remoteName}`, true);

// Fetch-only mode
if (fetchOnlyMode) {
  logSection("Checking for differences");
  const localCommit = run(`git rev-parse HEAD`, true);
  const remoteCommit = run(`git rev-parse ${remoteName}/${branch}`, true);

  if (localCommit === remoteCommit) {
    console.log("✅ Already up to date. No new commits found.\n");
  } else {
    console.log("⚠️  Updates available:\n");
    const diffLog = run(`git log ${localCommit}..${remoteName}/${branch} --oneline -n 10`, true);
    console.log(diffLog || "(No new commits found)");
    console.log("\n(Only the 10 most recent commits are shown.)");
  }
  process.exit(0);
}

// Check if subtree folder exists
const targetExists = fs.existsSync(prefix);

// Init mode or first import
if (!targetExists || initMode) {
  logSection("Initializing subtree (first import)");
  run(`git subtree add --prefix=${prefix} ${remoteName} ${branch} --squash`);
  console.log("\n✅ Subtree initialized successfully!");
  process.exit(0);
}

// Normal update mode
logSection("Checking working tree status");

// Ensure working tree is clean
const status = run("git status --porcelain", true);
if (status) {
  console.error("\n❌ Your working tree has uncommitted changes.");
  console.error("   Please commit or stash them before running the update-template script.\n");
  process.exit(1);
}

logSection("Pulling latest subtree changes");

const beforeHash = run(`git rev-parse HEAD`, true);
let afterHash = beforeHash;

try {
  run(`git subtree pull --prefix=${prefix} ${remoteName} ${branch} --squash`, true);
  afterHash = run(`git rev-parse HEAD`, true);
} catch (err) {
  // subtree pull returns error when already up to date, ignore
}

if (beforeHash === afterHash) {
  console.log("\n✅ Subtree is already up to date. No changes applied.");
} else {
  console.log("\n✅ Subtree updated successfully! Review diffs and commit if needed.");
}


console.log("\nDone.\n");
