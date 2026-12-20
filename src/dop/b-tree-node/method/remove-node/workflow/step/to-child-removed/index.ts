import type * as StateMachine from "@dop/b-tree-node/method/remove-node/workflow/state-machine";

/**
 * 子から消すと決めたときだけ、子の下から key を消す（removeNode を子に対してもう一度まわす）
 * 葉から消す・何もしないと決めたときは、再帰せずにそのまま次へ渡す
 *
 * @example
 * // t = 2、[1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * //        [3]
 * //    ┌────┴───┐
 * // [1 | 2]    [4]
 *
 * // 子から消す：右の子 [4] から 4 を消すと、子は空になり下限を下回る
 * toChildRemoved(2, removeNode)(toPlannedRemoval(initialize(4)(根)));
 * // => { kind: "ChildRemoved", parent: { entries: [3], children: [[1 | 2], [4]] }, index: 1,
 * //      child: { kind: "UnderflowedNode", removed: { entries: [], children: [] } } }
 *
 * // 葉から消す：再帰しない
 * toChildRemoved(2, removeNode)({ kind: "PlannedLeafRemoval", node: [1 | 2], index: 0 });
 * // => { kind: "PlannedLeafRemoval", node: [1 | 2], index: 0 }
 */
export const toChildRemoved: StateMachine.ToChildRemoved =
  (minimumDegree, removeNode) => (planned) => {
    switch (planned.kind) {
      case "PlannedChildRemoval":
        return {
          kind: "ChildRemoved",
          parent: planned.parent,
          index: planned.index,
          child: removeNode(minimumDegree, planned.key)(planned.child),
        };
      case "PlannedLeafRemoval":
      case "PlannedNoRemoval":
        return planned;
    }
  };
