/** Leaving chosen entries out of a tree without scanning again. */

import { Node } from "./node.js";

/**
 * A copy of `root` without the entries in `hidden`, given as paths relative to
 * the root (`src/components`). Returns `root` itself when nothing is hidden.
 */
export function prune(root: Node, hidden: ReadonlySet<string>): Node {
  if (!hidden.size) return root;

  const copy = (node: Node, path: string): Node => {
    const clone = new Node(node.name, {
      isDir: node.isDir,
      size: node.size,
      truncated: node.truncated,
      error: node.error,
    });
    for (const child of node.children) {
      const childPath = path ? `${path}/${child.name}` : child.name;
      if (!hidden.has(childPath)) clone.add(copy(child, childPath));
    }
    return clone;
  };

  return copy(root, "");
}
