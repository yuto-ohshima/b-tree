import type * as BaseData from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";

/**
 * 兄弟がキーを1個貸しても、下限（t - 1 個）を下回らないかどうかを返す
 *
 * @param minimumDegree 最小次数
 * @param siblingNode 兄弟ノード
 *
 * @returns キーが t 個以上あれば true
 */
export const canLend =
  (minimumDegree: BaseData.BTreeRootMinimumDegree) =>
  <V>(siblingNode: BTreeNode<V>): boolean => {
    return siblingNode.keys.length > minimumDegree - 1;
  };
