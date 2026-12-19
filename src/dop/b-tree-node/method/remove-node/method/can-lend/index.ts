import type { BTreeNode } from "@dop/b-tree-node/data";

/**
 * キーを1個渡しても、下限（t - 1 個）を下回らないか
 *
 * @example
 * // t = 2 なら、2個以上あれば1個渡せる
 * canLend(2)(葉 [1 | 2]); // => true
 * canLend(2)(葉 [1]); // => false
 */
export const canLend =
  (minimumDegree: number) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.entries.length > minimumDegree - 1;
  };
