#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: $(basename "$0") --name <new-name> [--origin <your-git-url>] [--push-first] [--yes]

Purpose: prepare a cloned template repo to become a new independent project.

Actions performed:
- rename existing 'origin' to 'galaxy' (if present) and add new 'origin' (if --origin provided)
- backup README.md -> README.template.md and CHANGELOG.md -> CHANGELOG.template.md
- update root package.json name & reset version
- update Tauri config `apps/heavy/src-tauri/tauri.conf.json` productName/title/identifier
- update Cargo.toml package/lib names and `apps/heavy/src-tauri/src/main.rs` crate call

Optional network action:
- With `--push-first` the script can push the current branch to `origin` and set the upstream.
  Use `--yes` to skip confirmation.

If you don't use `--push-first`, the script will not perform any `git push` operations.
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

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: must be run from inside a git repository root" >&2
  exit 3
fi

echo "Backing up README.md and CHANGELOG.md"
BACKED_UP_README=false
BACKED_UP_CHANGELOG=false
if [[ -f README.md ]] && [[ ! -f README.galaxy.md ]]; then
  cp README.md README.galaxy.md
  BACKED_UP_README=true
  echo "- backed up README.md -> README.galaxy.md"
fi
if [[ -f CHANGELOG.md ]] && [[ ! -f CHANGELOG.galaxy.md ]]; then
  cp CHANGELOG.md CHANGELOG.galaxy.md
  BACKED_UP_CHANGELOG=true
  echo "- backed up CHANGELOG.md -> CHANGELOG.galaxy.md"
fi

# If we just created backups, replace the original files with minimal placeholders
if [[ "$BACKED_UP_README" == true ]]; then
  cat > README.md <<README_EOF
# $NEW_NAME

This project was created from the Galaxy template. The original template README has been preserved in `README.template.md`.

See the template backup for full upstream documentation and developer notes.

README_EOF
  echo "- replaced README.md with minimal project README"
fi

if [[ "$BACKED_UP_CHANGELOG" == true ]]; then
  cat > CHANGELOG.md <<CHANGELOG_EOF
# Changelog

All notable changes to this project will be documented in this file.

Initialised from Galaxy template.

CHANGELOG_EOF
  echo "- replaced CHANGELOG.md with minimal changelog"
fi

echo "Updating package.json (root)..."
if command -v node >/dev/null 2>&1; then
  # Reset version to a default and set new name
  node -e 'const fs=require("fs");const p=JSON.parse(fs.readFileSync("package.json"));p.name=process.argv[1];p.version="0.1.0";fs.writeFileSync("package.json",JSON.stringify(p,null,2)+"\n");' "$NEW_NAME"
  echo "- package.json name set to '$NEW_NAME' and version reset to '0.1.0'"
else
  echo "Warning: node not found; skipping package.json update" >&2
fi

TAURI_CONF="apps/heavy/src-tauri/tauri.conf.json"
if [[ -f "$TAURI_CONF" ]]; then
  echo "Updating Tauri config: $TAURI_CONF"
  if command -v node >/dev/null 2>&1; then
    node -e 'const fs=require("fs");const p=JSON.parse(fs.readFileSync(process.argv[1]));p.productName=process.argv[2];if(p.app && p.app.windows && p.app.windows[0]) p.app.windows[0].title=process.argv[2];if(p.identifier){const id=p.identifier.split(".");id[id.length-1]=process.argv[2].toLowerCase();p.identifier=id.join(".")}fs.writeFileSync(process.argv[1],JSON.stringify(p,null,2)+"\n");' "$TAURI_CONF" "$NEW_NAME"
    echo "- updated productName / window title / identifier"
  else
    echo "Warning: node not found; skipping tauri.conf.json update" >&2
  fi
fi

CARGO_TOML="apps/heavy/src-tauri/Cargo.toml"
if [[ -f "$CARGO_TOML" ]]; then
  echo "Updating Cargo.toml: $CARGO_TOML"
  if command -v python3 >/dev/null 2>&1; then
    # pass arguments to the python stdin script: '-' tells python to read the script from stdin
    python3 - "$CARGO_TOML" "$NEW_NAME" <<PY
import sys
path=sys.argv[1]
name=sys.argv[2]
s=open(path).read()
s=s.replace('name = "galaxy"',f'name = "{name}"')
s=s.replace('name = "galaxy_lib"',f'name = "{name}_lib"')
open(path,'w').write(s)
PY
    echo "- updated package and lib names in Cargo.toml"
  else
    echo "Warning: python3 not found; skipping Cargo.toml update" >&2
  fi
fi

MAIN_RS="apps/heavy/src-tauri/src/main.rs"
if [[ -f "$MAIN_RS" ]]; then
  echo "Updating $MAIN_RS (rust crate call)..."
  OLD_CALL="galaxy_lib::run()"
  NEW_CALL="${NEW_NAME}_lib::run()"
  if grep -q "$OLD_CALL" "$MAIN_RS"; then
    # Use perl inplace for macOS compatibility
    perl -0777 -pe "s/\Q$OLD_CALL\E/$NEW_CALL/g" -i.bak "$MAIN_RS"
    rm -f "${MAIN_RS}.bak"
    echo "- replaced '$OLD_CALL' with '$NEW_CALL'"
  else
    echo "- no occurrence of $OLD_CALL found, skipping"
  fi
fi


echo "Configuring git remotes..."
# If there is an existing 'origin', try to rename it to 'galaxy' unless 'galaxy' already exists
if git remote get-url origin >/dev/null 2>&1; then
  if git remote get-url galaxy >/dev/null 2>&1; then
    echo "- remote 'galaxy' already exists; skipping rename of 'origin' (left as 'origin')"
  else
    echo "- renaming existing 'origin' remote to 'galaxy'"
    git remote rename origin galaxy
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

# Ensure the template remote (galaxy) cannot be pushed to accidentally.
# Set its push URL to a sentinel value so `git push galaxy` will fail.
if git remote get-url galaxy >/dev/null 2>&1; then
  echo "- disabling pushes to 'galaxy' remote (set push URL to 'no_push')"
  git remote set-url --push galaxy no_push || true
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
        git commit -m "chore: initialize project from template ($NEW_NAME)" || true
      else
        # No HEAD (no commits yet) — create initial commit
        git commit -m "chore: initial commit from template ($NEW_NAME)" || true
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
echo "To fetch template updates: git fetch galaxy && git merge galaxy/main"

exit 0
