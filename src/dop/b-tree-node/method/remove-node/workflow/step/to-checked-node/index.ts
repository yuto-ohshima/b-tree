import { buildNode } from "@dop/b-tree-node/method/build-node";
import { isUnderflow } from "@dop/b-tree-node/method/remove-node/calculation";
import type * as StateMachine from "@dop/b-tree-node/method/remove-node/workflow/state-machine";

/**
 * key を消した後のノードが、キーの下限を保っているか確かめる
 * 保っていれば BTreeNode にし、下回っていれば消した後の形のまま返す
 * BTreeNode にできなければ（木が壊れていれば）、例外を投げる
 *
 * @example
 * // t = 2（根以外のノードのキーは1個以上）
 * toCheckedNode(2)({ entries: [1], children: [] });
 * // => { kind: "BalancedNode", node: 葉 [1] }
 * toCheckedNode(2)({ entries: [], children: [] });
 * // => { kind: "UnderflowedNode", removed: { entries: [], children: [] } }
 */
export const toCheckedNode: StateMachine.ToCheckedNode =
  (minimumDegree) => (removed) => {
    return isUnderflow(minimumDegree)(removed)
      ? { kind: "UnderflowedNode", removed }
      : { kind: "BalancedNode", node: buildNode(removed) };
  };
