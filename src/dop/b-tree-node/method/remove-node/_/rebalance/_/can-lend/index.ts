import type { BTreeNode } from "@dop/b-tree-node/data";

/**
 * キーを1個渡しても、下限（t - 1 個）を下回らないか
 */
export const canLend =
  (minimumDegree: number) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.keys.length > minimumDegree - 1;
  };
