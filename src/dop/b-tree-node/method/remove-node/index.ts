import {
  initialize,
  type StateMachine,
  toCheckedNode,
  toChildRemoved,
  toPlannedRemoval,
  toRemovedNode,
} from "./workflow";

/**
 * ノードとその子孫から key を取り除く
 *
 * 次の5つの段階を順に進める
 * 1. key を探す（initialize）→ 探した結果（SearchedKey）
 * 2. どこから何を消すか決める（toPlannedRemoval）→ 決めた消し方（PlannedRemoval）
 * 3. 子から消すと決めたときだけ、子でこのワークフローをもう一度まわす（toChildRemoved）→ 子から消した結果（ChildRemoved）など
 * 4. 子の結果を取り込むなどして、このノードから消した形にする（toRemovedNode）→ 消した後のノード（RemovedNode）
 * 5. 足りているか確かめる（toCheckedNode）→ 確かめたノード（CheckedNode）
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
 * // => { kind: "BalancedNode", node: [2] }
 *
 * // 葉から消して、下限を下回る（直すのは親）
 * removeNode(2, 1)([1]);
 * // => { kind: "UnderflowedNode", removed: { entries: [], children: [] } }
 *
 * // 内部ノードのキーを消す（直前のキー 2 を 3 の位置に移し、左の子から 2 を消す）
 * //        [3]                 [2]
 * //    ┌────┴───┐     →     ┌──┴──┐
 * // [1 | 2]    [4]         [1]   [4]
 * removeNode(2, 3)(node);
 * // => { kind: "BalancedNode", node: 上の右の木 }
 *
 * // 葉まで探しても見つからなければ、何も変えない
 * removeNode(2, 9)(node);
 * // => { kind: "BalancedNode", node: node と同じ形の木 }
 */
export const removeNode: StateMachine.RemoveNode =
  (minimumDegree, key) => (node) => {
    const searched = initialize(key)(node);
    const planned = toPlannedRemoval(searched);
    const resolved = toChildRemoved(minimumDegree, removeNode)(planned);
    const removed = toRemovedNode(minimumDegree)(resolved);
    return toCheckedNode(minimumDegree)(removed);
  };

export type { State as RemoveNodeState } from "./workflow";
