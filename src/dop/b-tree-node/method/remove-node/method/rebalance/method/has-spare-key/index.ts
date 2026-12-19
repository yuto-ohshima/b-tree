import type { BTreeNode } from "@dop/b-tree-node/data";

/**
 * 下限（t - 1 個）より多くキーを持っていて、余分なキーがあるか
 * 余分なキーがあれば、1個減っても下限を下回らないので、兄弟に1個渡せる
 *
 * @example
 * // t = 2 なら下限は1個なので、2個以上あれば余分がある
 * hasSpareKey(2)(葉 [1 | 2]); // => true
 * hasSpareKey(2)(葉 [1]); // => false（1個減らすと下限を下回る）
 */
export const hasSpareKey =
  (minimumDegree: number) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.entries.length > minimumDegree - 1;
  };
