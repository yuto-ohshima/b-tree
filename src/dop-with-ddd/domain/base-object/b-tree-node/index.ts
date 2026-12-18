import type {
  BTreeNodeKey,
  BTreeNodeLeaf,
} from "@dop-with-ddd/domain/base-data";

/**
 * B-tree のノード
 */
type BTreeNode<V> = {
  /**
   * 昇順に並んだキー
   */
  readonly keys: ReadonlyArray<BTreeNodeKey>;
  /**
   * keys[i] に対応する値
   */
  readonly values: ReadonlyArray<V>;
  /**
   * 子ノード。葉なら空で、葉でなければ keys.length + 1 個ある。
   * children[i] の下には、keys[i - 1] より大きく keys[i] より小さいキーが入る
   */
  readonly children: ReadonlyArray<BTreeNode<V>>;
  /**
   * 葉なら true
   */
  readonly leaf: BTreeNodeLeaf;
};

export * as BTreeNodeMethod from "./method";
export type { BTreeNode };
