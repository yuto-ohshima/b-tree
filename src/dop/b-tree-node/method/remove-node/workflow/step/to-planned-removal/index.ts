import type * as StateMachine from "@dop/b-tree-node/method/remove-node/workflow/state-machine";
import { toParts } from "@dop/b-tree-node/method/to-parts";

/**
 * 探した結果から、このノードでどこから何を消すかを決める
 * 内部ノードで見つけたときと、子に任せたときは、どちらも「子から消す」にまとめる
 *
 * @example
 * // [1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * //        [3]
 * //    ┌────┴───┐
 * // [1 | 2]    [4]
 *
 * // 葉で見つけた：その葉の組を消す
 * toPlannedRemoval(initialize(1)([1 | 2]));
 * // => { kind: "PlannedLeafRemoval", node: [1 | 2], index: 0 }
 *
 * // 内部ノードで見つけた：3 の代わりに直前の組 2 を置いた親に、左の子から 2 を消した結果を取り込む
 * toPlannedRemoval(initialize(3)(根));
 * // => { kind: "PlannedChildRemoval", parent: { entries: [2], children: [[1 | 2], [4]] }, index: 0, child: [1 | 2], key: 2 }
 *
 * // 子に任せた：右の子から 4 を消した結果を、今の親に取り込む
 * toPlannedRemoval(initialize(4)(根));
 * // => { kind: "PlannedChildRemoval", parent: { entries: [3], children: [[1 | 2], [4]] }, index: 1, child: [4], key: 4 }
 *
 * // 見つからなかった：何もしない
 * toPlannedRemoval(initialize(9)([4]));
 * // => { kind: "PlannedNoRemoval", node: [4] }
 */
export const toPlannedRemoval: StateMachine.ToPlannedRemoval = (searched) => {
  switch (searched.kind) {
    case "FoundInLeaf":
      return {
        kind: "PlannedLeafRemoval",
        node: searched.node,
        index: searched.index,
      };
    case "FoundInInternal":
      return {
        kind: "PlannedChildRemoval",
        parent: {
          entries: searched.node.entries.with(
            searched.index,
            searched.predecessor,
          ),
          children: searched.node.children,
        },
        index: searched.index,
        child: searched.child,
        key: searched.predecessor.key,
      };
    case "DelegatedToChild":
      return {
        kind: "PlannedChildRemoval",
        parent: toParts(searched.node),
        index: searched.index,
        child: searched.child,
        key: searched.key,
      };
    case "NotFound":
      return { kind: "PlannedNoRemoval", node: searched.node };
  }
};
