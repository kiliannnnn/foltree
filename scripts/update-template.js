#!/usr/bin/env node
import { execSync } from "child_process";

function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

function getArg(index, defaultValue) {
  return process.argv[index] || defaultValue;
}

try {
  console.log("🌌 Galaxy Template Updater\n");

  const repoUrl = getArg(2);
  const prefix = getArg(3);
  const branch = getArg(4, "main");
  const remoteName = "template-remote";

  if (!repoUrl || !prefix) {
    console.error("❌ Missing arguments.\n");
    console.log("Usage:");
    console.log("  npm run update-template -- <repo-url> <target-path> [branch]");
    console.log("\nExamples:");
    console.log("  npm run update-template -- https://github.com/tonuser/web-template.git apps/demo dev\n");
    process.exit(1);
  }

  console.log(`🔧 Settings:`);
  console.log(`   Repo:   ${repoUrl}`);
  console.log(`   Target: ${prefix}`);
  console.log(`   Branch: ${branch}\n`);

  // Check if remote exists
  const remotes = execSync("git remote").toString().split("\n");
  if (!remotes.includes(remoteName)) {
    console.log(`🛰️  Adding remote '${remoteName}'...`);
    run(`git remote add ${remoteName} ${repoUrl}`);
  } else {
    console.log(`🛰️  Remote '${remoteName}' already exists.`);
  }

  console.log("🔄 Fetching latest changes...");
  run(`git fetch ${remoteName}`);

  console.log(`📦 Pulling subtree from '${branch}' into '${prefix}'...`);
  run(`git subtree pull --prefix=${prefix} ${remoteName} ${branch} --squash`);

  console.log("\n✅ Template updated successfully!");
  console.log("👉 Review diffs and resolve any conflicts if necessary.\n");
} catch (err) {
  console.error("\n❌ Error during update:");
  console.error(err.message);
  process.exit(1);
}
