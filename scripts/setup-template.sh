#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: $(basename "$0") --name <new-name> --origin <your-git-url>

Purpose: prepare a cloned template repo to become a new independent project.

Actions performed:
- rename existing 'origin' to 'template' (if present) and add the new 'origin'
- backup README.md / CHANGELOG.md / AGENTS.md to *.template.md
- replace README.md / CHANGELOG.md / AGENTS.md with project-specific placeholders
- update root package metadata, package lock metadata and versions
- update Tauri product name, app title, extension name, identifier, Cargo package/lib names and Rust crate call
- update the Rust terminal package, binary name, artifact names, release env vars and install/update scripts
- replace common app-facing Galaxy labels with the new project name
- remove the generated Android/iOS projects (src-tauri/gen/android, gen/apple), which
  still carry the template identifier; recreate them with `bun run --filter heavy tauri:init:android`
  and `bun run --filter heavy tauri:init:ios`
- commit changes and push the current branch to origin
EOF
}


ORIGIN_URL=""
NEW_NAME=""

# If no args provided, print usage and exit without doing anything
if [[ $# -eq 0 ]]; then
  usage
  exit 0
fi

while [[ $# -gt 0 ]]; do
  case "$1" in
    --origin)
      ORIGIN_URL="$2"; shift 2;;
    --name)
      NEW_NAME="$2"; shift 2;;
    -h|--help)
      usage; exit 0;;
    *)
      echo "Unknown arg: $1"; usage; exit 1;;
  esac
done

if [[ -z "$NEW_NAME" ]]; then
  echo "Error: --name <new-name> is required" >&2
  usage
  exit 2
fi

if [[ -z "$ORIGIN_URL" ]]; then
  echo "Error: --origin <your-git-url> is required" >&2
  usage
  exit 2
fi

if [[ ! "$NEW_NAME" =~ [a-z] ]]; then
  echo "Error: --name must contain at least one lowercase ASCII letter (a-z)" >&2
  exit 2
fi

PROJECT_SLUG=$(printf '%s' "$NEW_NAME" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')
if [[ -z "$PROJECT_SLUG" ]]; then
  echo "Error: --name must produce a valid package slug" >&2
  exit 2
fi
if [[ "$PROJECT_SLUG" =~ ^[0-9] ]]; then
  PROJECT_SLUG="app-$PROJECT_SLUG"
fi
CRATE_NAME=${PROJECT_SLUG//-/_}
ENV_PREFIX=$(printf '%s' "$PROJECT_SLUG" | tr '[:lower:]-' '[:upper:]_')
DISPLAY_NAME="$NEW_NAME"

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: must be run from inside a git repository root" >&2
  exit 3
fi

echo "Derived names:"
echo "- display name: $DISPLAY_NAME"
echo "- package/binary name: $PROJECT_SLUG"
echo "- Rust crate identifier: $CRATE_NAME"
echo "- release env prefix: $ENV_PREFIX"

echo "Backing up README.md, CHANGELOG.md and AGENTS.md"
BACKED_UP_README=false
BACKED_UP_CHANGELOG=false
BACKED_UP_AGENTS=false
if [[ -f README.md ]] && [[ ! -f README.template.md ]]; then
  cp README.md README.template.md
  BACKED_UP_README=true
  echo "- backed up README.md -> README.template.md"
fi
if [[ -f CHANGELOG.md ]] && [[ ! -f CHANGELOG.template.md ]]; then
  cp CHANGELOG.md CHANGELOG.template.md
  BACKED_UP_CHANGELOG=true
  echo "- backed up CHANGELOG.md -> CHANGELOG.template.md"
fi
if [[ -f AGENTS.md ]] && [[ ! -f AGENTS.template.md ]]; then
  cp AGENTS.md AGENTS.template.md
  BACKED_UP_AGENTS=true
  echo "- backed up AGENTS.md -> AGENTS.template.md"
fi

# If we just created backups, replace the original files with minimal placeholders
if [[ "$BACKED_UP_README" == true ]]; then
  cat > README.md <<README_EOF
# $DISPLAY_NAME

This project was initialized from an upstream template. The original template README is preserved at [\`./README.template.md\`](./README.template.md).

See the template backup for full upstream documentation and developer notes.

README_EOF
  echo "- replaced README.md with minimal project README"
fi

if [[ "$BACKED_UP_CHANGELOG" == true ]]; then
  cat > CHANGELOG.md <<CHANGELOG_EOF
# Changelog

All notable changes to this project will be documented in this file.

Initialized from an upstream template.

CHANGELOG_EOF
  echo "- replaced CHANGELOG.md with minimal changelog"
fi

if [[ "$BACKED_UP_AGENTS" == true ]]; then
  cat > AGENTS.md <<AGENTS_EOF
# Agent Instructions — $DISPLAY_NAME

This project was initialized from an upstream template. The original template agent instructions are preserved in \`AGENTS.template.md\`.

Use \`package.json\` for workspace scripts, \`Cargo.toml\` for the Rust terminal workspace, and \`apps/heavy/src-tauri\` for Tauri native configuration.

Prefer focused changes, workspace-aware commands such as \`bun run --filter terminal build\`, and package-local verification before broader builds.

AGENTS_EOF
  echo "- replaced AGENTS.md with project-specific agent instructions"
fi

echo "Updating project names and template placeholders..."
# Bun is the repo runtime; Node works too. The script goes through a temp file
# because `bun -` does not read a program from stdin.
if command -v bun >/dev/null 2>&1; then
  js_runtime=bun
elif command -v node >/dev/null 2>&1; then
  js_runtime=node
else
  js_runtime=""
fi
if [ -n "$js_runtime" ]; then
  rename_script="$(mktemp "${TMPDIR:-/tmp}/setup-template.XXXXXX")"
  mv "$rename_script" "$rename_script.cjs"
  rename_script="$rename_script.cjs"
  trap 'rm -f "$rename_script"' EXIT
  cat >"$rename_script" <<'NODE'
const fs = require("fs");

const [displayName, slug, crateName, envPrefix] = process.argv.slice(2);
const libName = `${crateName}_lib`;
const identifierSegment = slug.replace(/-/g, "") || "app";

function exists(path) {
  return fs.existsSync(path);
}

function read(path) {
  return fs.readFileSync(path, "utf8");
}

function write(path, contents) {
  fs.writeFileSync(path, contents);
}

function updateJson(path, updater) {
  if (!exists(path)) return;
  const data = JSON.parse(read(path));
  updater(data);
  write(path, `${JSON.stringify(data, null, 2)}\n`);
}

function replaceText(path, replacements) {
  if (!exists(path)) return;
  let contents = read(path);
  for (const [pattern, replacement] of replacements) {
    contents = contents.replace(pattern, replacement);
  }
  write(path, contents);
}

updateJson("package.json", (data) => {
  data.name = slug;
  data.version = "0.1.0";
});

updateJson("package-lock.json", (data) => {
  data.name = slug;
  data.version = "0.1.0";
  if (data.packages && data.packages[""]) {
    data.packages[""].name = slug;
    data.packages[""].version = "0.1.0";
  }
});

updateJson("apps/heavy/src-tauri/tauri.conf.json", (data) => {
  data.productName = displayName;
  data.identifier = `com.kilian.${identifierSegment}`;
  if (data.app?.windows?.[0]) {
    data.app.windows[0].title = displayName;
  }
});

updateJson("apps/light/public/site.webmanifest", (data) => {
  data.name = displayName;
  data.short_name = displayName;
});

updateJson("assets/favicon-settings.json", (data) => {
  if (data.icon?.touch) {
    data.icon.touch.appTitle = displayName;
  }
  if (data.icon?.webAppManifest) {
    data.icon.webAppManifest.name = displayName;
    data.icon.webAppManifest.shortName = displayName;
  }
});

updateJson("apps/terminal/package.json", (data) => {
  data.description = `Rust terminal CLI for ${displayName}`;
  if (data.scripts) {
    for (const key of ["dev", "build", "test"]) {
      if (data.scripts[key]) {
        data.scripts[key] = data.scripts[key].replace(/-p galaxy\b/g, `-p ${slug}`);
      }
    }
  }
});

updateJson("apps/extension/package.json", (data) => {
  data.description = `Cross-browser WebExtension template for ${displayName}`;
});

replaceText("apps/heavy/src-tauri/Cargo.toml", [
  [/name = "galaxy-desktop"/g, `name = "${slug}-desktop"`],
  [/name = "galaxy_lib"/g, `name = "${libName}"`],
]);

replaceText("apps/heavy/src-tauri/src/main.rs", [
  [/galaxy_lib::run\(\)/g, `${libName}::run()`],
]);

replaceText("apps/terminal/Cargo.toml", [
  [/name = "galaxy"/g, `name = "${slug}"`],
]);

replaceText("Cargo.lock", [
  [/(\[\[package\]\]\nname = )"galaxy"/g, `$1"${slug}"`],
]);

replaceText("apps/heavy/src-tauri/Cargo.lock", [
  [/(\[\[package\]\]\nname = )"galaxy-desktop"/g, `$1"${slug}-desktop"`],
]);

replaceText("apps/terminal/src/cli.rs", [
  [/name = "galaxy"/g, `name = "${slug}"`],
  [/Reusable Rust terminal template for Galaxy projects/g, `Reusable Rust terminal for ${displayName}`],
  [/installed galaxy binary/g, `installed ${slug} binary`],
  [/GALAXY_API_BASE/g, `${envPrefix}_API_BASE`],
  [/galaxy auth login/g, `${slug} auth login`],
]);

// Session store, config dir and shared HTTP layer carry the project name and
// env prefix. The keychain SERVICE name in particular must be unique per fork
// so credentials don't collide with the template or sibling projects.
replaceText("apps/terminal/src/commands/auth.rs", [
  [/const SERVICE: &str = "galaxy"/g, `const SERVICE: &str = "${slug}"`],
  [/GALAXY_ACCESS_TOKEN/g, `${envPrefix}_ACCESS_TOKEN`],
  [/galaxy auth login/g, `${slug} auth login`],
  [/galaxy doctor/g, `${slug} doctor`],
]);

replaceText("apps/terminal/src/config.rs", [
  [/join\("galaxy"\)/g, `join("${slug}")`],
  [/galaxy config get\/set/g, `${slug} config get/set`],
  [/galaxy config command/g, `${slug} config command`],
  [/galaxy config set api-base/g, `${slug} config set api-base`],
]);

replaceText("apps/terminal/src/api.rs", [
  [/GALAXY_API_BASE/g, `${envPrefix}_API_BASE`],
  [/galaxy config set api-base/g, `${slug} config set api-base`],
  [/Galaxy backend/g, `${displayName} backend`],
]);

replaceText("apps/terminal/src/main.rs", [
  [/galaxy auth login/g, `${slug} auth login`],
  [/galaxy subscription change/g, `${slug} subscription change`],
  [/galaxy doctor/g, `${slug} doctor`],
]);

replaceText("apps/terminal/src/dashboard.rs", [
  [/✦ Galaxy/g, `✦ ${displayName}`],
  [/galaxy dashboard/g, `${slug} dashboard`],
  [/galaxy auth login/g, `${slug} auth login`],
]);

replaceText("apps/terminal/src/menu.rs", [
  [/galaxy auth login/g, `${slug} auth login`],
]);

replaceText("apps/terminal/src/commands/uninstall.rs", [
  [/galaxy executable/g, `${slug} executable`],
  [/galaxy binary/g, `${slug} binary`],
]);

replaceText("apps/terminal/src/commands/update.rs", [
  [/GALAXY_RELEASE_REPO/g, `${envPrefix}_RELEASE_REPO`],
  [/GALAXY_RELEASE_TAG/g, `${envPrefix}_RELEASE_TAG`],
  [/galaxy-updater/g, `${slug}-updater`],
  [/galaxy-macos-amd64/g, `${slug}-macos-amd64`],
  [/galaxy-macos-arm64/g, `${slug}-macos-arm64`],
  [/galaxy-linux-amd64/g, `${slug}-linux-amd64`],
  [/galaxy-win-amd64\.exe/g, `${slug}-win-amd64.exe`],
  [/\.galaxy-update/g, `.${slug}-update`],
  [/galaxy update/g, `${slug} update`],
  [/galaxy executable/g, `${slug} executable`],
  [/galaxy release/g, `${slug} release`],
  [/galaxy /g, `${slug} `],
]);

replaceText("scripts/build-cli.sh", [
  [/galaxy-macos-amd64/g, `${slug}-macos-amd64`],
  [/galaxy-macos-arm64/g, `${slug}-macos-arm64`],
  [/galaxy-linux-amd64/g, `${slug}-linux-amd64`],
  [/galaxy-win-amd64\.exe/g, `${slug}-win-amd64.exe`],
  [/galaxy-\*/g, `${slug}-*`],
  [/binary_name="galaxy"/g, `binary_name="${slug}"`],
]);

replaceText("scripts/install-cli.sh", [
  [/command -v galaxy/g, `command -v ${slug}`],
  [/GALAXY_RELEASE_REPO/g, `${envPrefix}_RELEASE_REPO`],
  [/GALAXY_RELEASE_TAG/g, `${envPrefix}_RELEASE_TAG`],
  [/GALAXY_INSTALL_DIR/g, `${envPrefix}_INSTALL_DIR`],
  [/galaxy-\$\{os\}-\$\{arch\}/g, `${slug}-\${os}-\${arch}`],
  [/galaxy-checksums/g, `${slug}-checksums`],
  [/\/galaxy\.XXXXXX/g, `/${slug}.XXXXXX`],
  [/install_target="\$install_dir\/galaxy"/g, `install_target="$install_dir/${slug}"`],
  [/install_target="\$install_dir\/galaxy\.exe"/g, `install_target="$install_dir/${slug}.exe"`],
  [/installing galaxy/gi, (match) => match[0] === "I" ? `Installing ${slug}` : `installing ${slug}`],
  [/galaxy release/g, `${slug} release`],
  [/installing galaxy/g, `installing ${slug}`],
  [/install galaxy/g, `install ${slug}`],
  [/galaxy already installed/g, `${slug} already installed`],
  [/before installing galaxy/g, `before installing ${slug}`],
  [/Installed galaxy/g, `Installed ${slug}`],
]);

replaceText("scripts/standard-version-cargo-lock.cjs", [
  [/GALAXY_PACKAGE_PATTERN/g, `${envPrefix}_PACKAGE_PATTERN`],
  [/name = "galaxy"/g, `name = "${slug}"`],
  [/galaxy package/g, `${slug} package`],
]);

replaceText("packages/core/src/stores/userStore.ts", [
  [/'galaxy'/g, `'${slug}'`],
]);

replaceText("apps/server/src/index.ts", [
  [/Galaxy API/g, `${displayName} API`],
]);

replaceText("apps/heavy/index.html", [
  [/<title>Galaxy<\/title>/g, `<title>${displayName}</title>`],
]);

replaceText("apps/heavy/src/layouts/Main.tsx", [
  [/>Galaxy<\/div>/g, `>${displayName}</div>`],
]);

for (const locale of ["en", "es", "fr", "ja"]) {
  replaceText(`apps/heavy/src/i18n/${locale}.json`, [
    [/"about\.card\.name": "Galaxy"/g, `"about.card.name": "${displayName}"`],
  ]);
}

replaceText("apps/heavy/src/pages/Contact.tsx", [
  [/hello@galaxy\.app/g, `hello@${slug}.app`],
  [/support@galaxy\.app/g, `support@${slug}.app`],
]);

replaceText("apps/extension/wxt.config.ts", [
  [/Galaxy Extension/g, `${displayName} Extension`],
  [/Galaxy projects/g, `${displayName} projects`],
  [/short_name: "Galaxy"/g, `short_name: "${displayName.slice(0, 12)}"`],
]);

replaceText("apps/extension/entrypoints/popup/index.html", [
  [/Galaxy Extension/g, `${displayName} Extension`],
]);

replaceText("apps/extension/entrypoints/popup/App.tsx", [
  [/Galaxy Extension/g, `${displayName} Extension`],
]);

replaceText("apps/extension/entrypoints/options/index.html", [
  [/Galaxy Extension Options/g, `${displayName} Extension Options`],
]);

replaceText("apps/extension/entrypoints/options/App.tsx", [
  [/Galaxy Extension Options/g, `${displayName} Extension Options`],
]);
NODE
  "$js_runtime" "$rename_script" "$DISPLAY_NAME" "$PROJECT_SLUG" "$CRATE_NAME" "$ENV_PREFIX"
  echo "- updated package, Tauri, Cargo, terminal, release script and common app labels"
else
  echo "Error: bun (or node) is required to update template placeholders" >&2
  exit 4
fi

# The Tauri mobile projects bake the identifier, crate and product names into
# Gradle/Xcode files and source paths; regenerating them is safer than renaming.
for gen_dir in apps/heavy/src-tauri/gen/android apps/heavy/src-tauri/gen/apple; do
  if [[ -d "$gen_dir" ]]; then
    git rm -r -q --cached --ignore-unmatch "$gen_dir" >/dev/null
    rm -rf "$gen_dir"
    echo "- removed $gen_dir (recreate it with the matching tauri:init script in apps/heavy)"
  fi
done


echo "Configuring git remotes..."
# If there is an existing 'origin', try to rename it to 'template' unless 'template' already exists
if git remote get-url origin >/dev/null 2>&1; then
  if git remote get-url template >/dev/null 2>&1; then
    echo "- remote 'template' already exists; skipping rename of 'origin' (left as 'origin')"
  else
    echo "- renaming existing 'origin' remote to 'template'"
    git remote rename origin template
  fi
fi

# Add the new 'origin' remote if a URL was provided
if [[ -n "$ORIGIN_URL" ]]; then
  if git remote get-url origin >/dev/null 2>&1; then
    echo "- remote 'origin' already exists, skipping add"
  else
    git remote add origin "$ORIGIN_URL"
    echo "- added remote 'origin' -> $ORIGIN_URL"
  fi
fi

# Ensure the template remote cannot be pushed to accidentally.
# Set its push URL to a sentinel value so `git push template` will fail.
if git remote get-url template >/dev/null 2>&1; then
  echo "- disabling pushes to 'template' remote (set push URL to 'no_push')"
  git remote set-url --push template no_push || true
fi

# Configure current branch to track origin/<branch> so default 'git push' uses origin
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")
  if [[ -n "$CURRENT_BRANCH" ]] && [[ "$CURRENT_BRANCH" != "HEAD" ]]; then
    # only set upstream if not already configured and origin exists
    if ! git rev-parse --abbrev-ref --symbolic-full-name @{u} >/dev/null 2>&1; then
      if git remote get-url origin >/dev/null 2>&1; then
        echo "- setting branch '$CURRENT_BRANCH' to track origin/$CURRENT_BRANCH"
        git config branch."$CURRENT_BRANCH".remote origin
        git config branch."$CURRENT_BRANCH".merge refs/heads/"$CURRENT_BRANCH"
      fi
    else
      echo "- branch '$CURRENT_BRANCH' already has an upstream; leaving as-is"
    fi
  fi
fi

### Push initial commit to origin by default
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")
if ! git remote get-url origin >/dev/null 2>&1; then
  echo "- cannot push: no 'origin' remote configured; skipping initial push"
else
  if [[ -z "$CURRENT_BRANCH" ]] || [[ "$CURRENT_BRANCH" == "HEAD" ]]; then
    echo "- cannot determine current branch to push; skipping"
  else
    # Stage & commit any changes (including the README/CHANGELOG placeholders)
    if [[ -n "$(git status --porcelain)" ]]; then
      echo "- committing local changes:"
      git add -A
      if git rev-parse --verify HEAD >/dev/null 2>&1; then
        git commit -m "chore: initialize project from template ($DISPLAY_NAME)" || true
      else
        # No HEAD (no commits yet) — create initial commit
        git commit -m "chore: initial commit from template ($DISPLAY_NAME)" || true
      fi
    else
      echo "- no local changes to commit"
    fi

    echo "- pushing '$CURRENT_BRANCH' to origin and setting upstream..."
    if git push --set-upstream origin "$CURRENT_BRANCH"; then
      echo "- push succeeded; branch '$CURRENT_BRANCH' now tracks origin/$CURRENT_BRANCH"
    else
      echo "! push failed. You can try: git push --set-upstream origin $CURRENT_BRANCH" >&2
    fi
  fi
fi

echo
echo "Done"
echo "To fetch template updates: git fetch template && git merge template/main"

exit 0
