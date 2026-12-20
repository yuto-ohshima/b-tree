import { Workflow } from "./workflow";

/**
 * ノードとその子孫から key を取り除く
 *
 * このノードのどこに key があるか（locateKey）で、次の4つの流れに分かれる
 * - KeyLocatedInLeaf → RemovedFromLeaf → RemovedNode
 * - KeyNotFoundInLeaf → RemovedNode
 * - KeyLocatedInInternal → PredecessorFound → ChildRemoved → ChildAbsorbed → RemovedNode
 * - KeyDelegatedToChild → ChildRemoved → ChildAbsorbed → RemovedNode
 * どの流れも、最後にキーの下限を下回ったか確かめて（checkUnderflow）終える
 *
 * ChildRemoved は、子ノードに対してこのワークフローを最初からもう一度通した結果を持つ（再帰）
 * 子のキーが足りなくなったら、このノードが直す
 * このノード自身のキーが足りなくなったら isUnderflow で知らせる（直すのは親の責務）
 * 木が壊れていたら、例外を投げる
 *
 * @example
 * // t = 2（根以外のノードのキーは1個以上）
 * // [1 | 2] はキー 1 と 2 を持つ葉（値は省略）
 *
 * // 葉から消して、下限を保つ
 * removeNode(2, 1)([1 | 2]);
 * // => { kind: "RemovedNode", parts: { entries: [2], children: [] }, isUnderflow: false }
 *
 * // 葉から消して、下限を下回る（直すのは親）
 * removeNode(2, 1)([1]);
 * // => { kind: "RemovedNode", parts: { entries: [], children: [] }, isUnderflow: true }
 *
 * // 内部ノードのキーを消す（直前のキー 2 を 3 の位置に移し、左の子から 2 を消す）
 * //        [3]                 [2]
 * //    ┌────┴───┐     →     ┌──┴──┐
 * // [1 | 2]    [4]         [1]   [4]
 * removeNode(2, 3)(node);
 * // => { kind: "RemovedNode", parts: { entries: [2], children: [[1], [4]] }, isUnderflow: false }
 *
 * // 葉まで探しても見つからなければ、何も変えない
 * removeNode(2, 9)(node);
 * // => { kind: "RemovedNode", parts: node と同じ形, isUnderflow: false }
 */
export const removeNode: Workflow.StateMachine.RemoveNode =
  (minimumDegree, key) => (node) => {
    const located = Workflow.Step.locateKey(key)(node);
    switch (located.kind) {
      case "KeyLocatedInLeaf": {
        const removed = Workflow.Step.removeFromLeaf(located);
        return Workflow.Step.checkUnderflow(minimumDegree)(removed);
      }
      case "KeyNotFoundInLeaf":
        return Workflow.Step.checkUnderflow(minimumDegree)(located);
      case "KeyLocatedInInternal": {
        const found = Workflow.Step.findPredecessor(located);
        const removed = Workflow.Step.removeFromChild(
          minimumDegree,
          removeNode,
        )(found);
        const absorbed = Workflow.Step.absorbChild(minimumDegree)(removed);
        return Workflow.Step.checkUnderflow(minimumDegree)(absorbed);
      }
      case "KeyDelegatedToChild": {
        const removed = Workflow.Step.removeFromChild(
          minimumDegree,
          removeNode,
        )(located);
        const absorbed = Workflow.Step.absorbChild(minimumDegree)(removed);
        return Workflow.Step.checkUnderflow(minimumDegree)(absorbed);
      }
      default:
        throw new Error("Invalid state");
    }
  };
