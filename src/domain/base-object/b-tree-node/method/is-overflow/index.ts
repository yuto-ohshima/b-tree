import type * as BaseData from "../../../../base-data";
import type { BTreeNode } from "../..";

/**
 * ノードがオーバーフローしているかどうかを判定する
 *
 * @param minimumDegree 最小次数
 * @param node ノード
 *
 * @returns ノードがオーバーフローしているかどうか
 */
export const isOverflow =
  (minimumDegree: BaseData.BTreeRootMinimumDegree) =>
  <V>(node: BTreeNode<V>): boolean => {
    /**
     * キーの数が 2minimumDegree - 1 個を超えているかどうかを判定する
     */
    return node.keys.length > 2 * minimumDegree - 1;
  };
