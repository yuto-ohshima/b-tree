import type { BTreeNode } from "@dop/b-tree-node/data";

/**
 * キーを1つも持たない葉を返す
 */
export const emptyNode = <V>(): BTreeNode<V> => ({
  keys: [],
  values: [],
  children: [],
  leaf: true,
});
