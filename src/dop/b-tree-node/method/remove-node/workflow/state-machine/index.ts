import type { BTreeNode } from "@dop/b-tree-node/data";
import type { Key } from "@dop/key";
import type * as State from "../state";

/**
 * removeNode の型
 * ノードとその子孫から key を取り除き、足りているか確かめたノードを返す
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
 * 探した結果に応じて、このノードから key を消す
 * SearchedKey → RemovedNode
 *
 * 子から消すときは、受け取った removeNode を使う（removeNode を import すると循環するため）
 */
type ToRemovedNode = (
  minimumDegree: number,
  removeNode: RemoveNode,
) => <V>(searched: State.SearchedKey<V>) => State.RemovedNode<V>;

/**
 * 消した後のノードが、キーの下限を保っているか確かめる
 * RemovedNode → CheckedNode
 */
type ToCheckedNode = (
  minimumDegree: number,
) => <V>(removed: State.RemovedNode<V>) => State.CheckedNode<V>;

export type { Initialize, RemoveNode, ToCheckedNode, ToRemovedNode };
