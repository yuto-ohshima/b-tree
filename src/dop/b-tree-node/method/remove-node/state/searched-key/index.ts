import type {
  BTreeNode,
  Entry,
  InternalBTreeNode,
  LeafBTreeNode,
} from "@dop/b-tree-node/data";
import type { Key } from "@dop/key";

/**
 * このノードで key を探した結果
 * 4つのどれかで、どれかによって消し方が決まる
 */
type SearchedKey<V> =
  | FoundInLeaf<V>
  | FoundInInternal<V>
  | DelegatedToChild<V>
  | NotFound<V>;

/**
 * 葉で key を見つけた
 */
type FoundInLeaf<V> = {
  readonly kind: "found-in-leaf";
  readonly node: LeafBTreeNode<V>;
  /**
   * key の位置
   */
  readonly index: number;
};

/**
 * 内部ノードで key を見つけた
 * 直前の組（左の子の下で一番大きい組）も見つけてある
 */
type FoundInInternal<V> = {
  readonly kind: "found-in-internal";
  readonly node: InternalBTreeNode<V>;
  /**
   * key の位置
   */
  readonly index: number;
  /**
   * key の左の子（children[index]）
   * 直前の組はこの下にある
   */
  readonly child: BTreeNode<V>;
  /**
   * 直前の組
   */
  readonly predecessor: Entry<V>;
};

/**
 * このノードには key がなかったので、子に任せた
 * key があるとすれば children[index] の下にある
 */
type DelegatedToChild<V> = {
  readonly kind: "delegated-to-child";
  readonly node: InternalBTreeNode<V>;
  /**
   * 子から消すキー
   */
  readonly key: Key;
  /**
   * 任せた子の位置
   */
  readonly index: number;
  /**
   * 任せた子（children[index]）
   */
  readonly child: BTreeNode<V>;
};

/**
 * 葉まで探しても key がなかった
 */
type NotFound<V> = {
  readonly kind: "not-found";
  readonly node: LeafBTreeNode<V>;
};

export type {
  DelegatedToChild,
  FoundInInternal,
  FoundInLeaf,
  NotFound,
  SearchedKey,
};
