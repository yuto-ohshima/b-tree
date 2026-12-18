import type { BTreeNode } from "@dop/b-tree-node/data";
import { elementAt } from "@util";

/**
 * ノードの下で一番右にある葉
 */
export const rightmostLeaf = <V>(node: BTreeNode<V>): BTreeNode<V> => {
  return node.leaf
    ? node
    : rightmostLeaf(elementAt(node.children.length - 1)(node.children));
};
