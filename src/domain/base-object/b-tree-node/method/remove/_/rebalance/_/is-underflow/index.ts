import type { BTreeNode } from "../../../../../..";
import type * as BaseData from "../../../../../../../../base-data";

/**
 * ノードのキーが下限（t - 1 個）より少ないかどうかを返す
 *
 * 根は下限より少なくてもよいので、根には使わない。
 *
 * @param minimumDegree 最小次数
 * @param node 調べるノード
 *
 * @returns キーが下限より少なければ true
 */
export const isUnderflow =
  (minimumDegree: BaseData.BTreeRootMinimumDegree) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.keys.length < minimumDegree - 1;
  };
