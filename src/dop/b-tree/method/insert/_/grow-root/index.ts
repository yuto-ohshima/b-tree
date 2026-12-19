import type {
  InsertedSplitBTreeNode,
  InternalBTreeNode,
} from "@dop/b-tree-node";

/**
 * 分かれた根から、真ん中の組だけを持つ新しい根を作る（木が1段高くなる）
 *
 * @example
 * growRoot({ kind: "split", middle: 3, left: [1 | 2], right: [4] });
 * // =>     [3]
 * //    ┌────┴───┐
 * // [1 | 2]    [4]
 */
export const growRoot = <V>(
  tree: InsertedSplitBTreeNode<V>,
): InternalBTreeNode<V> => ({
  kind: "internal",
  entries: [tree.middle],
  children: [tree.left, tree.right],
});
