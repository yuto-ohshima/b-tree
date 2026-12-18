import type { BTreeNode } from "@dop/b-tree-node/data";

/**
 * ノードのキーが上限（2t - 1 個）を超えているか
 */
export const isOverflow =
  (minimumDegree: number) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.keys.length > 2 * minimumDegree - 1;
  };
