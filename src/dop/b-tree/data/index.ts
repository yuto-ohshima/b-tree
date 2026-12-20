import type { BTreeNode } from "@dop/b-tree-node/data";

/**
 * B-tree 全体
 * 根ノードと最小次数を持つ
 */
type BTree<V> = {
  /**
   * 根ノード
   */
  readonly root: BTreeNode<V>;
  /**
   * 最小次数 t
   * 根以外のノードは、キーを t - 1 個以上 2t - 1 個以下持つ
   */
  readonly minimumDegree: number;
};

/**
 * 最小次数の下限
 */
export const MINIMUM_DEGREE_LOWER_BOUND = 2;

export type { BTree };
