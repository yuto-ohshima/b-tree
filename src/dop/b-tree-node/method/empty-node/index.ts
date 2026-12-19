import type { BTreeNode } from "@dop/b-tree-node/data";

/**
 * キーを1つも持たない葉を返す
 *
 * @example
 * emptyNode();
 * // => { kind: "leaf", entries: [] }
 */
export const emptyNode = <V>(): BTreeNode<V> => ({ kind: "leaf", entries: [] });
