import { rebalance, rightmostLeaf } from "./_";
import * as BaseData from "../../../../base-data";
import type { BTreeNode } from "../../../..";

/**
 * ノードからキーを削除する
 *
 * @param minimumDegree 最小次数
 * @param key 削除するキー
 * @param node ノード
 *
 * @returns 削除後の新しいノード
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
       * リーフノードでキーが見つかった場合、 i の位置のキーと値を取り除く
       */
      if (node.leaf) {
        return {
          ...node,
          keys: node.keys.toSpliced(i, 1),
          values: node.values.toSpliced(i, 1),
        };
      }

      const leafNode = rightmostLeaf(node.children[i]);
      const predecessorKey = leafNode.keys[leafNode.keys.length - 1];
      return rebalance(
        minimumDegree,
        i,
      )({
        ...node,
        keys: node.keys.with(i, predecessorKey),
        values: node.values.with(
          i,
          leafNode.values[leafNode.values.length - 1],
        ),
        children: node.children.with(
          i,
          remove(minimumDegree, predecessorKey)(node.children[i]),
        ),
      });
    }
    /**
     * リーフノードでキーが見つからない場合、何もしない
     */
    if (node.leaf) {
      return node;
    }
    /**
     * 内部ノードでキーが見つからない場合、子ノードから再帰的に削除し、
     * 子ノードのキーが足りなければ補う
     */
    const childNode = remove(minimumDegree, key)(node.children[i]);
    return rebalance(
      minimumDegree,
      i,
    )({
      ...node,
      children: node.children.with(i, childNode),
    });
  };
