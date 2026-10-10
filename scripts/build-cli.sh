#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
repo_root="$(cd "$script_dir/.." >/dev/null 2>&1 && pwd)"
cli_dir="$repo_root/apps/terminal"
bin_dir="$cli_dir/bin"

cross_targets=(
  "x86_64-apple-darwin"
  "aarch64-apple-darwin"
  "x86_64-unknown-linux-gnu"
  "x86_64-pc-windows-gnu"
)

declare -A platform_map=(
  ["x86_64-apple-darwin"]=foltree-macos-amd64
  ["aarch64-apple-darwin"]=foltree-macos-arm64
  ["x86_64-unknown-linux-gnu"]=foltree-linux-amd64
  ["x86_64-pc-windows-gnu"]=foltree-win-amd64.exe
)

echo "Building terminal CLI for multiple platforms..."
mkdir -p "$bin_dir"
rm -f "$bin_dir"/foltree-* "$bin_dir"/checksums.txt

for target in "${cross_targets[@]}"; do
  echo " → compiling target $target"
  target_dir="$repo_root/target/cross-$target"
  CARGO_TARGET_DIR="$target_dir" cross build --release --target "$target"
  release_dir="$target_dir/$target/release"
  binary_name="foltree"
  binary_path="$release_dir/$binary_name"
  if [[ "$target" == *windows* ]]; then
    binary_path+=".exe"
  fi
  if [[ ! -f "$binary_path" ]]; then
    echo "error: expected binary not found for $target" >&2
    exit 1
  fi
  dest_name="${platform_map[$target]}"
  echo "    ↳ copying to $dest_name"
  cp "$binary_path" "$bin_dir/$dest_name"
  chmod +x "$bin_dir/$dest_name"
done

echo "Artifacts written to $bin_dir"
hash_cmd=()
if command -v sha256sum >/dev/null 2>&1; then
  hash_cmd=(sha256sum)
elif command -v shasum >/dev/null 2>&1; then
  hash_cmd=(shasum -a 256)
fi
if [ ${#hash_cmd[@]} -gt 0 ]; then
  echo "Generating checksums"
  (cd "$bin_dir" && "${hash_cmd[@]}" foltree-* > checksums.txt)
  echo "wrote $bin_dir/checksums.txt"
else
  echo "warning: no checksum tool found, install sha256sum to generate checksums" >&2
fi
