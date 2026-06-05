const GALAXY_PACKAGE_PATTERN = /(\[\[package\]\]\nname = "galaxy"\nversion = ")[^"]+"/;

module.exports.readVersion = function readVersion(contents) {
  const match = contents.match(GALAXY_PACKAGE_PATTERN);
  if (!match) throw new Error('Cargo.lock galaxy package version not found');
  return contents.slice(match.index + match[1].length).split('"', 1)[0];
};

module.exports.writeVersion = function writeVersion(contents, version) {
  if (!GALAXY_PACKAGE_PATTERN.test(contents)) {
    throw new Error('Cargo.lock galaxy package version not found');
  }
  return contents.replace(GALAXY_PACKAGE_PATTERN, `$1${version}"`);
};
