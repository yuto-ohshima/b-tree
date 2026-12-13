import type { BTreeNodeKey, BTreeNodeLeaf } from "@domain/base-data";

/**
 * B-tree のノード
 */
type BTreeNode<V> = {
  /**
   * 昇順に並んだキー
   */
  keys: Array<BTreeNodeKey>;
  /**
   * keys[i] に対応する値
   */
  values: Array<V>;
  /**
   * 子ノード。葉なら空で、葉でなければ keys.length + 1 個ある。
   * children[i] の下には、keys[i - 1] より大きく keys[i] より小さいキーが入る
   */
  children: Array<BTreeNode<V>>;
  /**
   * 葉なら true
   */
  leaf: BTreeNodeLeaf;
};

export * as BTreeNodeMethod from "./method";
export type { BTreeNode };
