const VERSION_PATTERN = /^(\s*version\s*=\s*)"[^"]+"/m;

module.exports.readVersion = function readVersion(contents) {
  const match = contents.match(VERSION_PATTERN);
  if (!match) throw new Error('Cargo.toml package version not found');
  return contents.slice(match.index + match[1].length + 1).split('"', 1)[0];
};

module.exports.writeVersion = function writeVersion(contents, version) {
  if (!VERSION_PATTERN.test(contents)) {
    throw new Error('Cargo.toml package version not found');
  }
  return contents.replace(VERSION_PATTERN, `$1"${version}"`);
};
