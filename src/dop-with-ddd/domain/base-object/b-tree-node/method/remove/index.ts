import * as BaseData from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";
import { elementAt } from "@util";
import { rebalance, rightmostLeaf } from "./_";

/**
 * ノードとその子孫から key を取り除いた、新しいノードを返す
 *
 * key が見つからなければ、受け取ったノードをそのまま返す。
 * 返すノードはキーが下限（t - 1 個）より1個少ないことがあり、そのときの補充は親が行う。
 *
 * @param minimumDegree 最小次数
 * @param key 取り除くキー
 * @param node 取り除く元のノード
 *
 * @returns key を取り除いた後のノード
 */
export const remove =
  (
    minimumDegree: BaseData.BTreeRootMinimumDegree,
    key: BaseData.BTreeNodeKey,
  ) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const i = BaseData.BTreeNodeKeyMethod.lowerBound(key)(node.keys);

    if (BaseData.BTreeNodeKeyMethod.equal(node.keys[i], key)) {
      /**
       * 葉にあれば、i の位置のキーと値を消すだけで済む
       */
      if (node.leaf) {
        return {
          ...node,
          keys: node.keys.toSpliced(i, 1),
          values: node.values.toSpliced(i, 1),
        };
      }

      /**
       * 葉以外にあれば、直前のキー（左の子の下で一番大きいキー）を i の位置に移し、
       * 左の子の下からそのキーを消す。左の子のキーが足りなくなったら補う
       */
      const leafNode = rightmostLeaf(elementAt(i)(node.children));
      const predecessorKey = elementAt(leafNode.keys.length - 1)(leafNode.keys);
      return rebalance(
        minimumDegree,
        i,
      )({
        ...node,
        keys: node.keys.with(i, predecessorKey),
        values: node.values.with(
          i,
          elementAt(leafNode.values.length - 1)(leafNode.values),
        ),
        children: node.children.with(
          i,
          remove(minimumDegree, predecessorKey)(elementAt(i)(node.children)),
        ),
      });
    }
    /**
     * 葉まで来ても見つからないので、何もしない
     */
    if (node.leaf) {
      return node;
    }
    /**
     * key があるとすれば children[i] の下なので、そこから消す。
     * 子のキーが足りなくなったら補う
     */
    const childNode = remove(minimumDegree, key)(elementAt(i)(node.children));
    return rebalance(
      minimumDegree,
      i,
    )({
      ...node,
      children: node.children.with(i, childNode),
    });
  };
