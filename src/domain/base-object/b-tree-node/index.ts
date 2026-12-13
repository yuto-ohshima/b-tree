import type { BTreeNodeLeaf } from "../../base-data";

/**
 * B-tree のノード
 */
type BTreeNode<K, V> = {
  keys: Array<K>;
  values: Array<V>;
  /**
   * 子ノード
   */
  children: Array<BTreeNode<K, V>>;
  leaf: BTreeNodeLeaf;
};

export * as BTreeNodeMethod from "./method";
export type { BTreeNode };
