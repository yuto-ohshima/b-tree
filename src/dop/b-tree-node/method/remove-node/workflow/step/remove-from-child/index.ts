import type { StateMachine } from "@dop/b-tree-node/method/remove-node/workflow/state-machine";
import { toParts } from "@dop/b-tree-node/method/to-parts";
import { elementAt } from "@util";

/**
 * 子ノードに対してワークフロー全体を最初からもう一度通し、子の下から消す
 * 子の下に key があるときは key を消す
 * 内部ノードの key を消すときは、親の key を直前の組に置き換え、子の下から直前のキーを消す
 * それ以外の状態のときや、木が壊れていて子を読めなければ、例外を投げる
 *
 * @example
 * // t = 2、[1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * //        [3]
 * //    ┌────┴───┐
 * // [1 | 2]    [4]
 *
 * // 右の子 [4] から 4 を消すと、子は空になり下限を下回る
 * removeFromChild(2, removeNode)({ kind: "KeyDelegatedToChild", node: 根, key: 4, index: 1 });
 * // => { kind: "ChildRemoved", parent: { entries: [3], children: [[1 | 2], [4]] }, index: 1,
 * //      child: { kind: "RemovedNode", parts: { entries: [], children: [] }, isUnderflow: true } }
 *
 * // 3 を直前の組 2 に置き換え、左の子 [1 | 2] から 2 を消す
 * removeFromChild(2, removeNode)({ kind: "PredecessorFound", node: 根, index: 0, predecessor: 2 });
 * // => { kind: "ChildRemoved", parent: { entries: [2], children: [[1 | 2], [4]] }, index: 0,
 * //      child: { kind: "RemovedNode", parts: { entries: [1], children: [] }, isUnderflow: false } }
 */
export const removeFromChild: StateMachine.RemoveFromChild =
  (minimumDegree, removeNode) => (state) => {
    if (
      state.kind !== "KeyDelegatedToChild" &&
      state.kind !== "PredecessorFound"
    ) {
      throw new Error("Invalid state");
    }

    if (state.kind === "KeyDelegatedToChild") {
      return {
        kind: "ChildRemoved",
        parent: toParts(state.node),
        index: state.index,
        child: removeNode(
          minimumDegree,
          state.key,
        )(elementAt(state.index)(state.node.children)),
      };
    }

    return {
      kind: "ChildRemoved",
      parent: {
        entries: state.node.entries.with(state.index, state.predecessor),
        children: state.node.children,
      },
      index: state.index,
      child: removeNode(
        minimumDegree,
        state.predecessor.key,
      )(elementAt(state.index)(state.node.children)),
    };
  };
