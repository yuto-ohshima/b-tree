import type { BTreeNode, Entry } from "../node";

/**
 * ノードとその子孫に入れた結果
 * 収まったか、あふれて2つに分けたかのどちらか
 *
 * あふれたノードは返さない
 * あふれたときは分けた結果を返し、親が取り込む
 */
type InsertedBTreeNode<V> = InsertedFitBTreeNode<V> | InsertedSplitBTreeNode<V>;

/**
 * 入れた結果、キーの数が上限以内に収まった
 */
type InsertedFitBTreeNode<V> = {
  readonly kind: "fit";
  /**
   * 入れた後のノード
   */
  readonly node: BTreeNode<V>;
};

/**
 * 入れた結果あふれたので、真ん中の組で2つに分けた
 */
type InsertedSplitBTreeNode<V> = {
  readonly kind: "split";
  /**
   * 真ん中の組
   * 親に上げる
   */
  readonly middle: Entry<V>;
  /**
   * 真ん中より左の組と子を持つノード
   */
  readonly left: BTreeNode<V>;
  /**
   * 真ん中より右の組と子を持つノード
   */
  readonly right: BTreeNode<V>;
};

export type { InsertedBTreeNode, InsertedFitBTreeNode, InsertedSplitBTreeNode };
