import {
  absorbChild,
  checkUnderflow,
  findPredecessor,
  locateKey,
  removeFromChild,
  removeFromLeaf,
  type StateMachine,
} from "./workflow";

/**
 * ノードとその子孫から key を取り除く
 *
 * このノードのどこに key があるか（locateKey）で、次の4つの流れに分かれる
 * - KeyInLeaf → RemovedFromLeaf → RemovedNode
 * - KeyInInternal → PredecessorFound → ChildRemoved → ChildAbsorbed → RemovedNode
 * - KeyBelowChild → ChildRemoved → ChildAbsorbed → RemovedNode
 * - KeyNotInLeaf → RemovedNode
 * どの流れも、最後にキーの下限を下回ったか確かめて（checkUnderflow）終える
 *
 * ChildRemoved は、子ノードに対してこのワークフローを最初からもう一度通した結果を持つ（再帰）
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
 * // => { kind: "RemovedNode", parts: { entries: [2], children: [] }, underflowed: false }
 *
 * // 葉から消して、下限を下回る（直すのは親）
 * removeNode(2, 1)([1]);
 * // => { kind: "RemovedNode", parts: { entries: [], children: [] }, underflowed: true }
 *
 * // 内部ノードのキーを消す（直前のキー 2 を 3 の位置に移し、左の子から 2 を消す）
 * //        [3]                 [2]
 * //    ┌────┴───┐     →     ┌──┴──┐
 * // [1 | 2]    [4]         [1]   [4]
 * removeNode(2, 3)(node);
 * // => { kind: "RemovedNode", parts: 上の右の木, underflowed: false }
 *
 * // 葉まで探しても見つからなければ、何も変えない
 * removeNode(2, 9)(node);
 * // => { kind: "RemovedNode", parts: node と同じ形, underflowed: false }
 */
export const removeNode: StateMachine.RemoveNode =
  (minimumDegree, key) => (node) => {
    const located = locateKey(key)(node);
    switch (located.kind) {
      case "KeyInLeaf": {
        const removed = removeFromLeaf(located);
        return checkUnderflow(minimumDegree)(removed);
      }
      case "KeyInInternal": {
        const found = findPredecessor(located);
        const removed = removeFromChild(minimumDegree, removeNode)(found);
        const absorbed = absorbChild(minimumDegree)(removed);
        return checkUnderflow(minimumDegree)(absorbed);
      }
      case "KeyBelowChild": {
        const removed = removeFromChild(minimumDegree, removeNode)(located);
        const absorbed = absorbChild(minimumDegree)(removed);
        return checkUnderflow(minimumDegree)(absorbed);
      }
      case "KeyNotInLeaf":
        return checkUnderflow(minimumDegree)(located);
    }
  };

export type { State as RemoveNodeState } from "./workflow";
