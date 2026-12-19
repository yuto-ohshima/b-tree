import type { Parts } from "@dop/b-tree-node/data";
import { rebalance } from "@dop/b-tree-node/method/remove-node/method";
import { toBrokenTree } from "@dop/b-tree-node/method/remove-node/workflow/method";
import type {
  CheckedNode,
  RemoveNodeError,
} from "@dop/b-tree-node/method/remove-node/workflow/state";
import { Result } from "@praha/byethrow";

/**
 * 子（children[i]）から消して確かめた結果（CheckedNode）を、取り込んだ親（RemovedNode）にする
 * 子が下限を保っていれば子を入れ替えるだけ
 * 下回っていれば、兄弟から借りるか併合して直す
 * 直す途中で木が壊れていると分かれば、broken-tree で失敗する
 *
 * @example
 * // 子が下限を保っていれば、children[i] を入れ替えるだけ
 * toAbsorbedParent(2, 1, { kind: "balanced", node: [4 | 5] })(parts);
 *
 * // 子が下限を下回っていれば、rebalance で直す
 * //        [3]                            [2]
 * //    ┌────┴───┐   → 子 [4] の 4 を消す  ┌──┴──┐
 * // [1 | 2]    [4]     （空になった）     [1]   [3]
 * toAbsorbedParent(2, 1, { kind: "underflowed", removed: { entries: [], children: [] } })(parts);
 */
export const toAbsorbedParent =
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
