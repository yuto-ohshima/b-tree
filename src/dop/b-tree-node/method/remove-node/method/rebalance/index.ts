import type { Parts } from "@dop/b-tree-node/data";
import { elementAt } from "@util";
import { borrowFromLeft } from "../borrow-from-left";
import { borrowFromRight } from "../borrow-from-right";
import { canLend } from "../can-lend";
import { mergeChildren } from "../merge-children";

/**
 * キーが足りなくなった children[i]（short）を、兄弟から借りるか併合して直す
 *
 * 左の兄弟から借りる → 右の兄弟から借りる → 左の兄弟と併合する → 右の兄弟と併合する、の順に試す
 * parts.children[i] は古いままなので、代わりに short を使う
 *
 * @example
 * // t = 2 で、children[1] が空になった（short は空の葉）
 *
 * // 左の兄弟 [1 | 2] に余裕があるので、借りる
 * //        [3]                  [2]
 * //    ┌────┴───┐      →     ┌──┴──┐
 * // [1 | 2]    (空)         [1]   [3]
 * rebalance(2, 1, short)(parts);
 *
 * // 左の兄弟 [1] に余裕がないので、併合する（親のキーは0個になり、その親が直す）
 * //      [3]
 * //    ┌──┴──┐     →    entries []、children [[1 | 3]]
 * //   [1]   (空)
 * rebalance(2, 1, short)(parts);
 */
export const rebalance =
  <V>(minimumDegree: number, i: number, short: Parts<V>) =>
  (parts: Parts<V>): Parts<V> => {
    const { children } = parts;

    if (i > 0 && canLend(minimumDegree)(elementAt(i - 1)(children))) {
      return borrowFromLeft(i, short)(parts);
    }
    if (
      i < children.length - 1 &&
      canLend(minimumDegree)(elementAt(i + 1)(children))
    ) {
      return borrowFromRight(i, short)(parts);
    }
    return i > 0
      ? mergeChildren(i - 1, { right: short })(parts)
      : mergeChildren(i, { left: short })(parts);
  };
