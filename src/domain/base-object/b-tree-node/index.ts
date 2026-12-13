import type { BTreeNodeKey, BTreeNodeLeaf } from "../../base-data";

/**
 * B-tree のノード
 */
type BTreeNode<V> = {
  keys: Array<BTreeNodeKey>;
  values: Array<V>;
  /**
   * 子ノード
   */
  children: Array<BTreeNode<V>>;
  leaf: BTreeNodeLeaf;
};

export * as BTreeNodeMethod from "./method";
export type { BTreeNode };
