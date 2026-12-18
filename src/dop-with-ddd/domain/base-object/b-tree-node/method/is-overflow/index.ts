import type * as BaseData from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";

/**
 * ノードのキーが上限（2t - 1 個）より多いかどうかを返す
 *
 * @param minimumDegree 最小次数
 * @param node 調べるノード
 *
 * @returns キーが上限より多ければ true
 */
export const isOverflow =
  (minimumDegree: BaseData.BTreeRootMinimumDegree) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.keys.length > 2 * minimumDegree - 1;
  };
