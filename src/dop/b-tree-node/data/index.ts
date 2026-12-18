import type { Key } from "../../key/data";

/**
 * B-tree のノード
 *
 * ただのデータで、振る舞いは持たない。このデータを扱う関数は function/ にあり、どれも元のノードを書き換えずに新しいノードを返す。
 */
export type BTreeNode<V> = {
  /**
   * 昇順に並んだキー
   */
  readonly keys: ReadonlyArray<Key>;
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
  readonly leaf: boolean;
};

/**
 * ノードを2つに分けた結果
 */
export type Split<V> = {
  /**
   * 真ん中のキー。親に上げる
   */
  readonly middleKey: Key;
  /**
   * 真ん中のキーに対応する値
   */
  readonly middleValue: V;
  /**
   * 真ん中より左のキー・値・子を持つノード
   */
  readonly left: BTreeNode<V>;
  /**
   * 真ん中より右のキー・値・子を持つノード
   */
  readonly right: BTreeNode<V>;
};
