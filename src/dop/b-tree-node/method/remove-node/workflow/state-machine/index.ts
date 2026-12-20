import type { BTreeNode } from "@dop/b-tree-node/data";
import type { Key } from "@dop/key";
import type { State } from "../state";

/**
 * removeNode の段階
 */
export namespace StateMachine {
  /**
   * 最初の段階：このノードのどこに key があるかを調べる
   * BTreeNode → KeyInLeaf | KeyNotInLeaf | KeyInInternal | KeyBelowChild
   */
  export type LocateKey = (
    key: Key,
  ) => <V>(
    node: BTreeNode<V>,
  ) =>
    | State.KeyInLeaf<V>
    | State.KeyNotInLeaf<V>
    | State.KeyInInternal<V>
    | State.KeyBelowChild<V>;

  /**
   * 葉から key の組を消す
   * KeyInLeaf → RemovedFromLeaf
   */
  export type RemoveFromLeaf = <V>(
    state: State.KeyInLeaf<V>,
  ) => State.RemovedFromLeaf<V>;

  /**
   * 内部ノードの key の直前の組を探す
   * KeyInInternal → PredecessorFound
   */
  export type FindPredecessor = <V>(
    state: State.KeyInInternal<V>,
  ) => State.PredecessorFound<V>;

  /**
   * ワークフロー全体：ノードとその子孫から key を取り除き、キーの下限を保ったか確かめる
   * BTreeNode → RemovedNode
   */
  export type RemoveNode = (
    minimumDegree: number,
    key: Key,
  ) => <V>(node: BTreeNode<V>) => State.RemovedNode<V>;

  /**
   * 子ノードに対してワークフロー全体（RemoveNode）を最初からもう一度通し、子の下から消す（再帰）
   * KeyBelowChild | PredecessorFound → ChildRemoved
   *
   * removeNode を import すると循環するので、引数で受け取る
   */
  export type RemoveFromChild = (
    minimumDegree: number,
    removeNode: RemoveNode,
  ) => <V>(
    state: State.KeyBelowChild<V> | State.PredecessorFound<V>,
  ) => State.ChildRemoved<V>;

  /**
   * 子の結果を親に取り込む
   * ChildRemoved → ChildAbsorbed
   */
  export type AbsorbChild = (
    minimumDegree: number,
  ) => <V>(state: State.ChildRemoved<V>) => State.ChildAbsorbed<V>;

  /**
   * このノードでの削除を終え、キーの下限を下回ったか確かめる
   * RemovedFromLeaf | ChildAbsorbed | KeyNotInLeaf → RemovedNode
   */
  export type CheckUnderflow = (
    minimumDegree: number,
  ) => <V>(
    state:
      | State.RemovedFromLeaf<V>
      | State.ChildAbsorbed<V>
      | State.KeyNotInLeaf<V>,
  ) => State.RemovedNode<V>;
}
