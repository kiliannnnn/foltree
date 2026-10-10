const FOLTREE_PACKAGE_PATTERN = /(\[\[package\]\]\nname = "foltree"\nversion = ")[^"]+"/;

module.exports.readVersion = function readVersion(contents) {
  const match = contents.match(FOLTREE_PACKAGE_PATTERN);
  if (!match) throw new Error('Cargo.lock foltree package version not found');
  return contents.slice(match.index + match[1].length).split('"', 1)[0];
};

module.exports.writeVersion = function writeVersion(contents, version) {
  if (!FOLTREE_PACKAGE_PATTERN.test(contents)) {
    throw new Error('Cargo.lock foltree package version not found');
  }
  return contents.replace(FOLTREE_PACKAGE_PATTERN, `$1${version}"`);
};
