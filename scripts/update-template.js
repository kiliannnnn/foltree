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

function getArg(index, defaultValue) {
  return process.argv[index] || defaultValue;
}

function logSection(title) {
  console.log(`\n✨ ${title}`);
  console.log("──────────────────────────────");
}

// Parse CLI arguments
try {
  console.log("\n🌌 Galaxy Template Updater");
  console.log("==============================");

  const repoUrl = process.argv[2];
  const prefix = process.argv[3];

  let branch = "main";          // default branch
  let remoteName = "template-remote";
  let initMode = false;
  let fetchOnlyMode = false;

  // Process extra arguments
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
      branch = arg; // first non-flag argument after target path
    }
  }

  if (!repoUrl || !prefix) {
    console.error("\n❌ Missing arguments.\n");
    console.log("Usage:");
    console.log("  npm run update-template -- <repo-url> <target-path> [branch] [--init|--fetch] [--remote <name>]");
    console.log("\nExamples:");
    console.log("  npm run update-template -- https://github.com/tonuser/web-template.git apps/light");
    console.log("  npm run update-template -- https://github.com/tonuser/web-template.git apps/demo dev --fetch");
    console.log("  npm run update-template -- https://github.com/tonuser/web-template.git apps/light main --remote web-template\n");
    process.exit(1);
  }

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

  logSection("Fetching latest changes");
  run(`git fetch ${remoteName}`, true);

  // Fetch-only mode
  if (fetchOnlyMode) {
    logSection("Checking for differences");
    const localCommit = run(`git log -1 --format=%H`, true);
    const remoteCommit = run(`git rev-parse ${remoteName}/${branch}`, true);

    if (localCommit === remoteCommit) {
      console.log("✅ Already up to date. No new commits found.\n");
    } else {
      console.log("⚠️  Updates available:\n");
      const diffLog = run(`git log ${localCommit}..${remoteName}/${branch} --oneline -n 10`, true);
      console.log(diffLog);
      console.log("\n(Only the 10 most recent commits are shown.)");
    }
    process.exit(0);
  }

  const targetExists = fs.existsSync(prefix);

  if (!targetExists || initMode) {
    logSection("Initializing subtree (first import)");
    run(`git subtree add --prefix=${prefix} ${remoteName} ${branch} --squash`);
    console.log("\n✅ Subtree initialized successfully!");
    process.exit(0);
  }

  // Normal update mode
  logSection("Pulling latest subtree changes");
  const beforeHash = run(`git rev-parse HEAD`, true);
  run(`git subtree pull --prefix=${prefix} ${remoteName} ${branch} --squash`);
  const afterHash = run(`git rev-parse HEAD`, true);

  if (beforeHash === afterHash) {
    console.log("\n✅ Already up to date. No changes merged.");
  } else {
    console.log("\n✅ Subtree updated successfully! Review diffs and commit if needed.");
  }

  console.log("\nDone.\n");

} catch (err) {
  console.error("\n❌ Error during update:");
  console.error(err.message);
  process.exit(1);
}
