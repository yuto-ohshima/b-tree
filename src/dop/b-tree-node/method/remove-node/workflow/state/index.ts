import type {
  Entry,
  InternalBTreeNode,
  LeafBTreeNode,
  Parts,
} from "@dop/b-tree-node/data";
import type { Key } from "@dop/key";

/**
 * removeNode の状態
 */
export namespace State {
  /**
   * 葉の中に key があった
   */
  export type KeyInLeaf<V> = Readonly<{
    kind: "KeyInLeaf";
    node: LeafBTreeNode<V>;
    /**
     * key の位置
     */
    index: number;
  }>;

  /**
   * 葉の中に key がなかった
   * 葉より下はないので、木のどこにも key はない
   */
  export type KeyNotInLeaf<V> = Readonly<{
    kind: "KeyNotInLeaf";
    node: LeafBTreeNode<V>;
  }>;

  /**
   * 内部ノードの中に key があった
   */
  export type KeyInInternal<V> = Readonly<{
    kind: "KeyInInternal";
    node: InternalBTreeNode<V>;
    /**
     * key の位置
     * 直前の組は、左の子（children[index]）の下にある
     */
    index: number;
  }>;

  /**
   * 内部ノードの中に key がなかった
   * key があるとすれば、子（children[index]）の下にある
   */
  export type KeyBelowChild<V> = Readonly<{
    kind: "KeyBelowChild";
    node: InternalBTreeNode<V>;
    key: Key;
    /**
     * key があるとすれば、その下にある子の位置
     */
    index: number;
  }>;

  /**
   * 葉から key の組を消した
   * まだキーの下限を保っているか確かめていない
   */
  export type RemovedFromLeaf<V> = Readonly<{
    kind: "RemovedFromLeaf";
    parts: Parts<V>;
  }>;

  /**
   * 内部ノードの key の直前の組（左の子の下で一番大きい組）を見つけた
   */
  export type PredecessorFound<V> = Readonly<{
    kind: "PredecessorFound";
    node: InternalBTreeNode<V>;
    /**
     * key の位置
     */
    index: number;
    predecessor: Entry<V>;
  }>;

  /**
   * 子（children[index]）の下から key を消し、子がキーの下限を保ったか確かめた
   * まだ親には取り込んでいない
   */
  export type ChildRemoved<V> = Readonly<{
    kind: "ChildRemoved";
    /**
     * 子の結果を取り込む親
     * 内部ノードの key を消すときは、key をもう直前の組に置き換えてある
     */
    parent: Parts<V>;
    /**
     * 子の位置
     */
    index: number;
    /**
     * 子から消して確かめた結果
     */
    child: RemovedNode<V>;
  }>;

  /**
   * 子の結果を親に取り込んだ
   * 子がキーの下限を下回っていたときは、兄弟から借りるか併合して直してある
   * 親自身はまだキーの下限を保っているか確かめていない
   */
  export type ChildAbsorbed<V> = Readonly<{
    kind: "ChildAbsorbed";
    parts: Parts<V>;
  }>;

  /**
   * このノードから key を消し終え、キーの下限（t - 1 個）を下回ったか確かめた
   * 下回っていたら、兄弟を知っている親が直す
   */
  export type RemovedNode<V> = Readonly<{
    kind: "RemovedNode";
    /**
     * 消した後の形
     * 下限を下回っていると B-tree の条件を満たさないので、BTreeNode にせずこの形のまま持つ
     */
    parts: Parts<V>;
    /**
     * キーの数が下限を下回ったか
     */
    underflowed: boolean;
  }>;
}
