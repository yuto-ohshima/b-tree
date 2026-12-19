import type { BTreeNode, LeafBTreeNode } from "@dop/b-tree-node/data";
import { elementAt } from "@util";

/**
 * ノードの下で一番右にある葉
 *
 * @example
 * //        [3]
 * //    ┌────┴────┐
 * // [1 | 2]   [4 | 5]
 * rightmostLeaf(node); // => [4 | 5]
 */
export const rightmostLeaf = <V>(node: BTreeNode<V>): LeafBTreeNode<V> => {
  return node.kind === "leaf"
    ? node
    : rightmostLeaf(elementAt(node.children.length - 1)(node.children));
};
