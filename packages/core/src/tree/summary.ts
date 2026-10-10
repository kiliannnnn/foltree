/** What a piece of text reads as, for live feedback while someone types. */

import type { Node } from "./node.js";
import { ParseError, detectFormat, parse, type ParseFormat } from "./parse.js";

export interface TextSummary {
  format: ParseFormat;
  tree: Node;
  folders: number;
  files: number;
}

/**
 * Detect and parse `text`, counting what it would create. Returns null for
 * empty text and throws ParseError for text that cannot be read.
 */
export function summarize(text: string, format = "auto"): TextSummary | null {
  if (!text.trim()) return null;
  let detected: ParseFormat;
  try {
    detected = format === "auto" ? detectFormat(text) : (format as ParseFormat);
  } catch (error) {
    if (error instanceof ParseError && error.message === "Nothing to parse.") return null;
    throw error;
  }
  const tree = parse(text, format);
  // A named root is itself a folder that will be created.
  const folders = tree.dirCount + (tree.name ? 1 : 0);
  return { format: detected, tree, folders, files: tree.fileCount };
}
