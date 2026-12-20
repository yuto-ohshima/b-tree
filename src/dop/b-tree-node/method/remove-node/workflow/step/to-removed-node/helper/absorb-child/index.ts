import type { Parts } from "@dop/b-tree-node/data";
import { rebalance } from "@dop/b-tree-node/method/remove-node/calculation";
import type * as State from "@dop/b-tree-node/method/remove-node/workflow/state";

/**
 * 子（children[i]）から消して確かめた結果（CheckedNode）を、取り込んだ親（RemovedNode）にする
 * 子が下限を保っていれば子を入れ替えるだけ
 * 下回っていれば、兄弟から借りるか併合して直す
 * 直す途中で木が壊れていると分かれば、例外を投げる
 *
 * @example
 * // 子が下限を保っていれば、children[i] を入れ替えるだけ
 * absorbChild(2, 1, { kind: "BalancedNode", node: [4 | 5] })(parts);
 *
 * // 子が下限を下回っていれば、rebalance で直す
 * //        [3]                            [2]
 * //    ┌────┴───┐   → 子 [4] の 4 を消す  ┌──┴──┐
 * // [1 | 2]    [4]     （空になった）     [1]   [3]
 * absorbChild(2, 1, { kind: "UnderflowedNode", removed: { entries: [], children: [] } })(parts);
 */
export const absorbChild =
  <V>(minimumDegree: number, i: number, child: State.CheckedNode<V>) =>
  (parts: Parts<V>): Parts<V> => {
    return child.kind === "BalancedNode"
      ? { ...parts, children: parts.children.with(i, child.node) }
      : rebalance(minimumDegree, i, child.removed)(parts);
  };
