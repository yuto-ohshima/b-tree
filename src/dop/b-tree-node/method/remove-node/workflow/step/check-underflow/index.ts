import { isUnderflow } from "@dop/b-tree-node/method/remove-node/calculation";
import type { StateMachine } from "@dop/b-tree-node/method/remove-node/workflow/state-machine";
import { toParts } from "@dop/b-tree-node/method/to-parts";

/**
 * このノードでの削除を終え、キーの下限（t - 1 個）を下回ったか確かめる
 * 葉に key がなかったときは、ノードを変えずに確かめる
 * 消した後でも key がなかったときでもなければ、例外を投げる
 *
 * @example
 * // t = 2（根以外のノードのキーは1個以上）、[1] はキー 1 を持つ葉（値は省略）
 * checkUnderflow(2)({ kind: "RemovedFromLeaf", parts: { entries: [1], children: [] } });
 * // => { kind: "RemovedNode", parts: { entries: [1], children: [] }, underflowed: false }
 * checkUnderflow(2)({ kind: "RemovedFromLeaf", parts: { entries: [], children: [] } });
 * // => { kind: "RemovedNode", parts: { entries: [], children: [] }, underflowed: true }
 * checkUnderflow(2)({ kind: "KeyNotInLeaf", node: [1] });
 * // => { kind: "RemovedNode", parts: { entries: [1], children: [] }, underflowed: false }
 */
export const checkUnderflow: StateMachine.CheckUnderflow =
  (minimumDegree) => (state) => {
    if (
      state.kind !== "RemovedFromLeaf" &&
      state.kind !== "ChildAbsorbed" &&
      state.kind !== "KeyNotInLeaf"
    ) {
      throw new Error("Invalid state");
    }

    const parts =
      state.kind === "KeyNotInLeaf" ? toParts(state.node) : state.parts;
    return {
      kind: "RemovedNode",
      parts,
      underflowed: isUnderflow(minimumDegree)(parts),
    };
  };
