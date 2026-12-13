import type { BTreeRootMinimumDegree } from "../../base-data";
import type { BTreeNode } from "../../base-object";

/**
 * B-tree のルート
 */
type BTreeRoot<V> = {
  root: BTreeNode<V>;
  /**
   * 最小次数
   */
  minimumDegree: BTreeRootMinimumDegree;
};

export * as BTreeRootMethod from "./method";
export type { BTreeRoot };
