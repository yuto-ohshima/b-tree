import type { BTreeRootMinimumDegree } from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object";

/**
 * B-tree 全体。根ノードと最小次数を持つ
 */
type BTreeRoot<V> = {
  /**
   * 根ノード
   */
  readonly root: BTreeNode<V>;
  /**
   * 最小次数
   */
  readonly minimumDegree: BTreeRootMinimumDegree;
};

export * as BTreeRootMethod from "./method";
export type { BTreeRoot };
