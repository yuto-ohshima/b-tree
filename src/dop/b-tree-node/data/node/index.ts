import type { Key } from "@dop/key/data";
import type { NonEmptyArray } from "@util";

/**
 * B-tree のノード
 * 葉か内部ノードのどちらか
 *
 * ただのデータで、振る舞いは持たない
 * このデータを扱う関数は method/ にあり、どれも元のノードを書き換えずに新しいノードを返す
 * 葉か内部ノードかは kind で分かれるので、「葉なのに子がある」「内部ノードなのにキーがない」状態は作れない
 */
type BTreeNode<V> = LeafBTreeNode<V> | InternalBTreeNode<V>;

/**
 * 葉
 * 子を持たない
 */
type LeafBTreeNode<V> = {
  readonly kind: "leaf";
  /**
   * キーの昇順に並んだ組
   */
  readonly entries: ReadonlyArray<Entry<V>>;
};

/**
 * 葉ではないノード
 * キーを1つ以上持ち、子を entries.length + 1 個持つ
 *
 * children[i] の下には、entries[i - 1].key より大きく entries[i].key より小さいキーが入る
 * 子の数が entries.length + 1 であることは型では表せないので、buildNode で確かめる
 */
type InternalBTreeNode<V> = {
  readonly kind: "internal";
  /**
   * キーの昇順に並んだ組
   * 1つ以上ある
   */
  readonly entries: NonEmptyArray<Entry<V>>;
  /**
   * 子ノード
   */
  readonly children: ReadonlyArray<BTreeNode<V>>;
};

/**
 * キーと、それに対応する値の組
 *
 * キーと値を別々の配列で持つと数が食い違いうるので、組にして持つ
 */
type Entry<V> = {
  readonly key: Key;
  readonly value: V;
};

export type { BTreeNode, Entry, InternalBTreeNode, LeafBTreeNode };
