import type { BTreeNode } from "../../../../../..";
import type * as BaseData from "../../../../../../../../base-data";

/**
 * ノードのキーが足りなくなっているかどうかを判定する
 *
 * 根以外のノードは、キーを t - 1 個以上持たなければならない。
 *
 * @param minimumDegree 最小次数
 * @param node ノード
 *
 * @returns ノードのキーが下限（t - 1 個）を下回っているかどうか
 */
export const isUnderflow =
  (minimumDegree: BaseData.BTreeRootMinimumDegree) =>
  <V>(node: BTreeNode<V>): boolean => {
    /**
     * キーの数が minimumDegree - 1 個未満かどうかを判定する
     */
    return node.keys.length < minimumDegree - 1;
  };
