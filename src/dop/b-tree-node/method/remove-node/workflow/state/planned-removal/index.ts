import type { BTreeNode, LeafBTreeNode, Parts } from "@dop/b-tree-node/data";
import type { Key } from "@dop/key";

/**
 * このノードで、どこから何を消すか決めた
 * 葉から消すか、子から消すか、何もしないかのどれか
 */
type PlannedRemoval<V> =
  | PlannedLeafRemoval<V>
  | PlannedChildRemoval<V>
  | PlannedNoRemoval<V>;

/**
 * 葉の index の組を消すと決めた
 */
type PlannedLeafRemoval<V> = {
  readonly kind: "PlannedLeafRemoval";
  readonly node: LeafBTreeNode<V>;
  /**
   * 消す組の位置
   */
  readonly index: number;
};

/**
 * 子（children[index]）の下から key を消し、その結果を parent に取り込むと決めた
 * 内部ノードで key を見つけたときは、key の代わりに直前の組を置いた parent を持ち、子からは直前のキーを消す
 */
type PlannedChildRemoval<V> = {
  readonly kind: "PlannedChildRemoval";
  /**
   * 子の結果を取り込む親
   */
  readonly parent: Parts<V>;
  /**
   * 子の位置
   */
  readonly index: number;
  /**
   * key を消す子（children[index]）
   */
  readonly child: BTreeNode<V>;
  /**
   * 子の下から消すキー
   */
  readonly key: Key;
};

/**
 * key がないので、何もしないと決めた
 */
type PlannedNoRemoval<V> = {
  readonly kind: "PlannedNoRemoval";
  readonly node: LeafBTreeNode<V>;
};

export type {
  PlannedChildRemoval,
  PlannedLeafRemoval,
  PlannedNoRemoval,
  PlannedRemoval,
};
