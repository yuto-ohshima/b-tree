import type { BTreeNode, Parts } from "@dop/b-tree-node/data";

/**
 * ノードを、組み立て途中の形にする（葉なら子は空）
 *
 * @example
 * toParts(葉 [1 | 2]);
 * // => { entries: [1 | 2], children: [] }
 */
export const toParts = <V>(node: BTreeNode<V>): Parts<V> => ({
  entries: node.entries,
  children: node.kind === "leaf" ? [] : node.children,
});
