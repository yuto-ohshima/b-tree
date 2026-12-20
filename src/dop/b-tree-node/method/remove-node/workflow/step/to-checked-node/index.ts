import { buildNode } from "@dop/b-tree-node/method/build-node";
import { isUnderflow } from "@dop/b-tree-node/method/remove-node/calculation";
import { brokenTreeFrom } from "@dop/b-tree-node/method/remove-node/workflow/helper";
import type {
  CheckedNode,
  RemovedNode,
  RemoveNodeError,
} from "@dop/b-tree-node/method/remove-node/workflow/state";
import { Result } from "@praha/byethrow";

/**
 * key を消した後のノードが、キーの下限を保っているか確かめる
 * 保っていれば BTreeNode にし、下回っていれば消した後の形のまま返す
 * BTreeNode にできなければ（木が壊れていれば）、broken-tree で失敗する
 *
 * @example
 * // t = 2（根以外のノードのキーは1個以上）
 * toCheckedNode(2)({ entries: [1], children: [] });
 * // => 成功 { kind: "balanced", node: 葉 [1] }
 * toCheckedNode(2)({ entries: [], children: [] });
 * // => 成功 { kind: "underflowed", removed: { entries: [], children: [] } }
 */
export const toCheckedNode =
  <V>(minimumDegree: number) =>
  (removed: RemovedNode<V>): Result.Result<CheckedNode<V>, RemoveNodeError> => {
    if (isUnderflow(minimumDegree)(removed)) {
      return Result.succeed({ kind: "underflowed", removed });
    }
    return Result.try({
      try: (): CheckedNode<V> => ({
        kind: "balanced",
        node: buildNode(removed),
      }),
      catch: brokenTreeFrom,
    });
  };
