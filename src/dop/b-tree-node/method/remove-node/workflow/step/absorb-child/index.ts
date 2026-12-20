import { buildNode } from "@dop/b-tree-node/method/build-node";
import { Calculation } from "@dop/b-tree-node/method/remove-node/calculation";
import type { StateMachine } from "@dop/b-tree-node/method/remove-node/workflow/state-machine";

/**
 * 子の結果を親に取り込む
 * 子が下限を保っていれば子を入れ替えるだけ、下回っていれば兄弟から借りるか併合して直す
 * 子から消した後の状態でなければ、例外を投げる
 * 下限を保った子を BTreeNode にできなければ（木が壊れていれば）、例外を投げる
 *
 * @example
 * // t = 2、[1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * // 子 [4] の 4 を消して空になったので、左の兄弟 [1 | 2] から借りて直す
 * //        [3]                            [2]
 * //    ┌────┴───┐   → 子 [4] の 4 を消す  ┌──┴──┐
 * // [1 | 2]    [4]     （空になった）     [1]   [3]
 * absorbChild(2)({ kind: "ChildRemoved", parent: 根, index: 1,
 *   child: { kind: "RemovedNode", parts: { entries: [], children: [] }, isUnderflow: true } });
 * // => { kind: "ChildAbsorbed", parts: { entries: [2], children: [[1], [3]] } }
 */
export const absorbChild: StateMachine.AbsorbChild =
  (minimumDegree) => (state) => {
    if (state.kind !== "ChildRemoved") {
      throw new Error("Invalid state");
    }

    if (state.child.isUnderflow) {
      return {
        kind: "ChildAbsorbed",
        parts: Calculation.rebalance(
          minimumDegree,
          state.index,
          state.child.parts,
        )(state.parent),
      };
    }

    return {
      kind: "ChildAbsorbed",
      parts: {
        ...state.parent,
        children: state.parent.children.with(
          state.index,
          buildNode(state.child.parts),
        ),
      },
    };
  };
