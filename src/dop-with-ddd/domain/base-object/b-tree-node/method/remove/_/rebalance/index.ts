import type * as BaseData from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";
import { elementAt } from "@util";
import {
  borrowFromLeft,
  borrowFromRight,
  canLend,
  isUnderflow,
  mergeChildren,
} from "./_";

/**
 * i 番目の子のキーが下限（t - 1 個）より少なければ、兄弟から借りるか兄弟と併合して補う
 *
 * 次の順に試す。
 * 1. 左の兄弟に余りがあれば、1個借りる
 * 2. 右の兄弟に余りがあれば、1個借りる
 * 3. どちらにも余りがなければ、兄弟と併合する
 *
 * 併合すると親のキーが1個減るので、このノード自身のキーが下限より少なくなることがある。
 * そのときの補充は、このノードの親が行う。
 *
 * @param minimumDegree 最小次数
 * @param i 調べる子の位置
 * @param node 親ノード
 *
 * @returns 補った後の親ノード
 */
export const rebalance =
  (minimumDegree: BaseData.BTreeRootMinimumDegree, i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    /**
     * 子のキーが足りていれば、何もしない
     */
    if (!isUnderflow(minimumDegree)(elementAt(i)(node.children))) {
      return node;
    }
    /**
     * 左の兄弟に余りがあれば、左から1個借りる
     */
    if (i > 0 && canLend(minimumDegree)(elementAt(i - 1)(node.children))) {
      return borrowFromLeft(i)(node);
    }
    /**
     * 右の兄弟に余りがあれば、右から1個借りる
     */
    if (
      i < node.children.length - 1 &&
      canLend(minimumDegree)(elementAt(i + 1)(node.children))
    ) {
      return borrowFromRight(i)(node);
    }
    /**
     * 左の兄弟がいれば、左の兄弟と併合する
     */
    if (i > 0) {
      return mergeChildren(i - 1)(node);
    }
    /**
     * 一番左の子なので、右の兄弟と併合する
     */
    return mergeChildren(i)(node);
  };
