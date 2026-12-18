import type { BTreeNode } from "@dop/b-tree-node/data";
import { elementAt } from "@util";
import {
  borrowFromLeft,
  borrowFromRight,
  canLend,
  isUnderflow,
  mergeChildren,
} from "./_";

/**
 * children[i] のキーが下限を下回っていたら、兄弟から借りるか併合して直した、新しいノードを返す
 *
 * 左の兄弟から借りる → 右の兄弟から借りる → 左の兄弟と併合する → 右の兄弟と併合する、の順に試す。
 */
export const rebalance =
  (minimumDegree: number, i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const children = node.children;

    if (!isUnderflow(minimumDegree)(elementAt(i)(children))) {
      return node;
    }
    if (i > 0 && canLend(minimumDegree)(elementAt(i - 1)(children))) {
      return borrowFromLeft(i)(node);
    }
    if (
      i < children.length - 1 &&
      canLend(minimumDegree)(elementAt(i + 1)(children))
    ) {
      return borrowFromRight(i)(node);
    }
    return i > 0 ? mergeChildren(i - 1)(node) : mergeChildren(i)(node);
  };
