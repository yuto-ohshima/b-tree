import type { BTreeNode } from "@dop/b-tree-node/data";
import type { Key } from "@dop/key";
import type * as State from "../state";

/**
 * ワークフロー全体：ノードとその子孫から key を取り除き、足りているか確かめる
 * BTreeNode → CheckedNode
 */
type RemoveNode = (
  minimumDegree: number,
  key: Key,
) => <V>(node: BTreeNode<V>) => State.CheckedNode<V>;

/**
 * 最初の段階：ワークフローの外のデータ（key とノード）から、最初の状態を作る
 * BTreeNode → SearchedKey
 */
type Initialize = (key: Key) => <V>(node: BTreeNode<V>) => State.SearchedKey<V>;

/**
 * 探した結果から、このノードでどこから何を消すかを決める
 * SearchedKey → PlannedRemoval
 */
type ToPlannedRemoval = <V>(
  searched: State.SearchedKey<V>,
) => State.PlannedRemoval<V>;

/**
 * 子から消すと決めたときだけ、子に対してワークフロー全体（RemoveNode）をもう一度まわす（再帰）
 * PlannedRemoval → PlannedLeafRemoval | ChildRemoved | PlannedNoRemoval
 *
 * 子から消すときは、受け取った removeNode を使う（removeNode を import すると循環するため）
 */
type ToChildRemoved = (
  minimumDegree: number,
  removeNode: RemoveNode,
) => <V>(
  planned: State.PlannedRemoval<V>,
) =>
  | State.PlannedLeafRemoval<V>
  | State.ChildRemoved<V>
  | State.PlannedNoRemoval<V>;

/**
 * 葉から消すか、子の結果を親に取り込むかして、このノードから key を消した形にする
 * PlannedLeafRemoval | ChildRemoved | PlannedNoRemoval → RemovedNode
 */
type ToRemovedNode = (
  minimumDegree: number,
) => <V>(
  resolved:
    | State.PlannedLeafRemoval<V>
    | State.ChildRemoved<V>
    | State.PlannedNoRemoval<V>,
) => State.RemovedNode<V>;

/**
 * 消した後のノードが、キーの下限を保っているか確かめる
 * RemovedNode → CheckedNode
 */
type ToCheckedNode = (
  minimumDegree: number,
) => <V>(removed: State.RemovedNode<V>) => State.CheckedNode<V>;

export type {
  Initialize,
  RemoveNode,
  ToCheckedNode,
  ToChildRemoved,
  ToPlannedRemoval,
  ToRemovedNode,
};
