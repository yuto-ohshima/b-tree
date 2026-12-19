import type { Parts } from "@dop/b-tree-node/data";
import type {
  CheckedNode,
  RemoveNodeError,
} from "@dop/b-tree-node/method/remove-node/state";
import { Result } from "@praha/byethrow";
import { rebalance } from "../rebalance";
import { toBrokenTree } from "../to-broken-tree";

/**
 * children[i] から消して確かめた結果を、このノードに取り込む
 * 子が下限を保っていれば子を入れ替えるだけ
 * 下回っていれば、兄弟から借りるか併合して直す
 * 直す途中で木が壊れていると分かれば、broken-tree で失敗する
 *
 * @example
 * // 子が下限を保っていれば、children[i] を入れ替えるだけ
 * absorbRemoved(2, 1, { kind: "balanced", node: [4 | 5] })(parts);
 *
 * // 子が下限を下回っていれば、rebalance で直す
 * //        [3]                            [2]
 * //    ┌────┴───┐   → 子 [4] の 4 を消す  ┌──┴──┐
 * // [1 | 2]    [4]     （空になった）     [1]   [3]
 * absorbRemoved(2, 1, { kind: "underflowed", removed: { entries: [], children: [] } })(parts);
 */
export const absorbRemoved =
  <V>(minimumDegree: number, i: number, child: CheckedNode<V>) =>
  (parts: Parts<V>): Result.Result<Parts<V>, RemoveNodeError> => {
    if (child.kind === "balanced") {
      return Result.succeed({
        ...parts,
        children: parts.children.with(i, child.node),
      });
    }
    return Result.try({
      try: () => rebalance(minimumDegree, i, child.removed)(parts),
      catch: toBrokenTree,
    });
  };
