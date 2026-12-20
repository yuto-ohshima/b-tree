import type { BTreeNode } from "@dop/b-tree-node/data";
import type { Key } from "@dop/key";
import type { CheckedNode } from "./workflow";
import { toCheckedNode, toRemovedNode, toSearchedKey } from "./workflow";

/**
 * ノードとその子孫から key を取り除く
 *
 * 次の3つの段階を順に進める（状態と、状態を移す関数は workflow/ にある）
 * 1. key を探す（toSearchedKey）→ 探した結果（SearchedKey）
 * 2. key を消す（toRemovedNode）→ 消した後のノード（RemovedNode）
 * 3. 足りているか確かめる（toCheckedNode）→ 確かめたノード（CheckedNode）
 *
 * 子のキーが足りなくなったら、このノードが直す
 * このノード自身のキーが足りなくなったら underflowed で知らせる（直すのは親の責務）
 * 木が壊れていたら、例外を投げる
 *
 * @example
 * // t = 2（根以外のノードのキーは1個以上）
 * // [1 | 2] はキー 1 と 2 を持つ葉（値は省略）
 *
 * // 葉から消して、下限を保つ
 * removeNode(2, 1)([1 | 2]);
 * // => { kind: "balanced", node: [2] }
 *
 * // 葉から消して、下限を下回る（直すのは親）
 * removeNode(2, 1)([1]);
 * // => { kind: "underflowed", removed: { entries: [], children: [] } }
 *
 * // 内部ノードのキーを消す（直前のキー 2 を 3 の位置に移し、左の子から 2 を消す）
 * //        [3]                 [2]
 * //    ┌────┴───┐     →     ┌──┴──┐
 * // [1 | 2]    [4]         [1]   [4]
 * removeNode(2, 3)(node);
 * // => { kind: "balanced", node: 上の右の木 }
 *
 * // 葉まで探しても見つからなければ、何も変えない
 * removeNode(2, 9)(node);
 * // => { kind: "balanced", node: node と同じ形の木 }
 */
export const removeNode =
  (minimumDegree: number, key: Key) =>
  <V>(node: BTreeNode<V>): CheckedNode<V> => {
    const searched = toSearchedKey(key)(node);
    const removed = toRemovedNode<V>(minimumDegree, removeNode)(searched);
    return toCheckedNode<V>(minimumDegree)(removed);
  };

export type {
  BalancedNode,
  CheckedNode,
  DelegatedToChild,
  FoundInInternal,
  FoundInLeaf,
  NotFound,
  RemovedNode,
  SearchedKey,
  UnderflowedNode,
} from "./workflow";
