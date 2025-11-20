#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<EOF
Usage: $(basename "$0") --name <new-name> [--template <template-git-url>] [--origin <your-git-url>] [--version <version>]

Purpose: prepare a cloned template repo to become a new independent project.

Actions performed:
- add a remote named 'template' (if --template provided)
- rename existing 'origin' to 'galaxy' (if present) and add new 'origin' (if --origin provided)
- backup README.md -> README.template.md and CHANGELOG.md -> CHANGELOG.template.md
- update root package.json name + version
- update Tauri config `apps/heavy/src-tauri/tauri.conf.json` productName/title/identifier
- update Cargo.toml package name and lib name in `apps/heavy/src-tauri/Cargo.toml`
- update `apps/heavy/src-tauri/src/main.rs` to call the new rust lib crate

This script does not push to any remote. After running, check the changes, commit, then push.
EOF
}

TEMPLATE_URL=""
ORIGIN_URL=""
NEW_NAME=""
VERSION="0.1.0"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --template)
      TEMPLATE_URL="$2"; shift 2;;
    --origin)
      ORIGIN_URL="$2"; shift 2;;
    --name)
      NEW_NAME="$2"; shift 2;;
    --version)
      VERSION="$2"; shift 2;;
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

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: must be run from inside a git repository root" >&2
  exit 3
fi

echo "Backing up README.md and CHANGELOG.md (if present)..."
if [[ -f README.md ]] && [[ ! -f README.template.md ]]; then
  cp README.md README.template.md
  echo "- backed up README.md -> README.template.md"
fi
if [[ -f CHANGELOG.md ]] && [[ ! -f CHANGELOG.template.md ]]; then
  cp CHANGELOG.md CHANGELOG.template.md
  echo "- backed up CHANGELOG.md -> CHANGELOG.template.md"
fi

echo "Configuring git remotes..."
if git remote get-url origin >/dev/null 2>&1; then
  echo "- renaming existing 'origin' remote to 'galaxy'"
  git remote rename origin galaxy || true
fi

if [[ -n "$TEMPLATE_URL" ]]; then
  if git remote get-url template >/dev/null 2>&1; then
    echo "- remote 'template' already exists, skipping add"
  else
    git remote add template "$TEMPLATE_URL"
    echo "- added remote 'template' -> $TEMPLATE_URL"
  fi
fi

if [[ -n "$ORIGIN_URL" ]]; then
  if git remote get-url origin >/dev/null 2>&1; then
    echo "- remote 'origin' already exists, skipping add"
  else
    git remote add origin "$ORIGIN_URL"
    echo "- added remote 'origin' -> $ORIGIN_URL"
  fi
fi

echo "Updating package.json (root)..."
if command -v node >/dev/null 2>&1; then
  node -e "const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json'));p.name=process.argv[1];p.version=process.argv[2];fs.writeFileSync('package.json',JSON.stringify(p,null,2)+"\n");" "$NEW_NAME" "$VERSION"
  echo "- package.json name set to '$NEW_NAME' and version to '$VERSION'"
else
  echo "Warning: node not found; skipping package.json update" >&2
fi

TAURI_CONF="apps/heavy/src-tauri/tauri.conf.json"
if [[ -f "$TAURI_CONF" ]]; then
  echo "Updating Tauri config: $TAURI_CONF"
  if command -v node >/dev/null 2>&1; then
    node -e "const fs=require('fs');const p=JSON.parse(fs.readFileSync(process.argv[1]));p.productName=process.argv[2];if(p.app && p.app.windows && p.app.windows[0]) p.app.windows[0].title=process.argv[2];if(p.identifier){const id=p.identifier.split('.');id[id.length-1]=process.argv[2].toLowerCase();p.identifier=id.join('.')}fs.writeFileSync(process.argv[1],JSON.stringify(p,null,2)+"\n");" "$TAURI_CONF" "$NEW_NAME"
    echo "- updated productName / window title / identifier"
  else
    echo "Warning: node not found; skipping tauri.conf.json update" >&2
  fi
fi

CARGO_TOML="apps/heavy/src-tauri/Cargo.toml"
if [[ -f "$CARGO_TOML" ]]; then
  echo "Updating Cargo.toml: $CARGO_TOML"
  if command -v python3 >/dev/null 2>&1; then
    python3 - <<PY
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

echo
echo "Done. Review changes (git status). Example next steps:"
echo "  git add -A"
echo "  git commit -m \"chore: initialize project from template ($NEW_NAME)\""
echo "  # then push to your origin (if you added one):"
echo "  git push --set-upstream origin main"
echo
echo "To fetch template updates later: git fetch template && git merge template/main"

exit 0
