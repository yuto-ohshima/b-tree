import type { BTreeNode } from "@dop/b-tree-node/data";

/**
 * ノードのキーが下限（t - 1 個）を下回っているか
 */
export const isUnderflow =
  (minimumDegree: number) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.keys.length < minimumDegree - 1;
  };
