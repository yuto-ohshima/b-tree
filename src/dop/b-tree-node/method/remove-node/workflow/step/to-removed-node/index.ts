import { rebalance } from "@dop/b-tree-node/method/remove-node/calculation";
import type * as StateMachine from "@dop/b-tree-node/method/remove-node/workflow/state-machine";
import { toParts } from "@dop/b-tree-node/method/to-parts";

/**
 * このノードから key を消した形にする
 * 葉から消すと決めたときは葉の組を消し、子から消したときは子の結果を親に取り込む
 * 子の結果を取り込むときは、子が下限を保っていれば子を入れ替えるだけ、下回っていれば兄弟から借りるか併合して直す
 *
 * @example
 * // t = 2、[1 | 2] はキー 1 と 2 を持つノード（値は省略）
 *
 * // 葉から消す
 * toRemovedNode(2)({ kind: "PlannedLeafRemoval", node: [1 | 2], index: 0 });
 * // => { entries: [2], children: [] }
 *
 * // 子の結果を取り込む（子が下限を下回った）：左の兄弟 [1 | 2] から借りて直す
 * //        [3]                            [2]
 * //    ┌────┴───┐   → 子 [4] の 4 を消す  ┌──┴──┐
 * // [1 | 2]    [4]     （空になった）     [1]   [3]
 * toRemovedNode(2)(toChildRemoved(2, removeNode)(toPlannedRemoval(initialize(4)(根))));
 * // => { entries: [2], children: [[1], [3]] }
 *
 * // 何もしない
 * toRemovedNode(2)({ kind: "PlannedNoRemoval", node: [4] });
 * // => { entries: [4], children: [] }
 */
export const toRemovedNode: StateMachine.ToRemovedNode =
  (minimumDegree) => (resolved) => {
    switch (resolved.kind) {
      case "PlannedLeafRemoval":
        return {
          entries: resolved.node.entries.toSpliced(resolved.index, 1),
          children: [],
        };
      case "ChildRemoved":
        return resolved.child.kind === "BalancedNode"
          ? {
              ...resolved.parent,
              children: resolved.parent.children.with(
                resolved.index,
                resolved.child.node,
              ),
            }
          : rebalance(
              minimumDegree,
              resolved.index,
              resolved.child.removed,
            )(resolved.parent);
      case "PlannedNoRemoval":
        return toParts(resolved.node);
    }
  };
