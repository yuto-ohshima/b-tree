import { buildNode } from "@dop/b-tree-node/method/build-node";
import { isUnderflow } from "@dop/b-tree-node/method/remove-node/calculation";
import type {
  CheckedNode,
  RemovedNode,
} from "@dop/b-tree-node/method/remove-node/workflow/state";

/**
 * key を消した後のノードが、キーの下限を保っているか確かめる
 * 保っていれば BTreeNode にし、下回っていれば消した後の形のまま返す
 * BTreeNode にできなければ（木が壊れていれば）、例外を投げる
 *
 * @example
 * // t = 2（根以外のノードのキーは1個以上）
 * toCheckedNode(2)({ entries: [1], children: [] });
 * // => { kind: "balanced", node: 葉 [1] }
 * toCheckedNode(2)({ entries: [], children: [] });
 * // => { kind: "underflowed", removed: { entries: [], children: [] } }
 */
export const toCheckedNode =
  <V>(minimumDegree: number) =>
  (removed: RemovedNode<V>): CheckedNode<V> => {
    return isUnderflow(minimumDegree)(removed)
      ? { kind: "underflowed", removed }
      : { kind: "balanced", node: buildNode(removed) };
  };
