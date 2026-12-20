import type { BTreeNode } from "@dop/b-tree-node/data";
import type { Key } from "@dop/key";
import type { State } from "../state";

/**
 * removeNode の段階
 */
export namespace StateMachine {
  /**
   * 最初の段階：このノードのどこに key があるかを調べる
   * BTreeNode → KeyLocatedInLeaf | KeyNotFoundInLeaf | KeyLocatedInInternal | KeyDelegatedToChild
   */
  export type LocateKey = (
    key: Key,
  ) => <V>(
    node: BTreeNode<V>,
  ) =>
    | State.KeyLocatedInLeaf<V>
    | State.KeyNotFoundInLeaf<V>
    | State.KeyLocatedInInternal<V>
    | State.KeyDelegatedToChild<V>;

  /**
   * 葉から key の組を消す
   * KeyLocatedInLeaf → RemovedFromLeaf（ほかの状態は例外）
   */
  export type RemoveFromLeaf = <V>(
    state: State.Union<V>,
  ) => State.RemovedFromLeaf<V>;

  /**
   * 内部ノードの key の直前の組を探す
   * KeyLocatedInInternal → PredecessorFound（ほかの状態は例外）
   */
  export type FindPredecessor = <V>(
    state: State.Union<V>,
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
   * KeyDelegatedToChild | PredecessorFound → ChildRemoved（ほかの状態は例外）
   *
   * removeNode を import すると循環するので、引数で受け取る
   */
  export type RemoveFromChild = (
    minimumDegree: number,
    removeNode: RemoveNode,
  ) => <V>(state: State.Union<V>) => State.ChildRemoved<V>;

  /**
   * 子の結果を親に取り込む
   * ChildRemoved → ChildAbsorbed（ほかの状態は例外）
   */
  export type AbsorbChild = (
    minimumDegree: number,
  ) => <V>(state: State.Union<V>) => State.ChildAbsorbed<V>;

  /**
   * このノードでの削除を終え、キーの下限を下回ったか確かめる
   * RemovedFromLeaf | ChildAbsorbed | KeyNotFoundInLeaf → RemovedNode（ほかの状態は例外）
   */
  export type CheckUnderflow = (
    minimumDegree: number,
  ) => <V>(state: State.Union<V>) => State.RemovedNode<V>;
}
