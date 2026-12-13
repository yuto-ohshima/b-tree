import type { BTreeNode } from "../../../../../";

/**
 * ノードの右端の葉ノードを取得する
 *
 * @param node ノード
 *
 * @returns ノードの右端の葉ノード
 */
export const rightmostLeaf = <V>(node: BTreeNode<V>): BTreeNode<V> => {
  /**
   * 葉ノードの場合は、そのノードを返す
   */
  if (node.leaf) {
    return node;
  }

  /**
   * 右端の子ノードの右端の葉ノードを再帰的に取得する
   */
  return rightmostLeaf(node.children[node.children.length - 1]);
};
