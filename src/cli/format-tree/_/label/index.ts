import type { PrintableNode } from "@cli/format-tree";

/**
 * ノードのキーを [1 | 2] の形の文字列にする
 */
export const label = (node: PrintableNode): string => {
  return `[${node.keys.join(" | ")}]`;
};
