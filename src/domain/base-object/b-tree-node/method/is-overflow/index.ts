import type * as BaseData from "../../../../base-data";
import type { BTreeNode } from "../..";

/**
 * ノードがオーバーフローしているかどうかを判定する
 *
 * @param node ノード
 * @param minimumDegree 最小次数
 *
 * @returns ノードがオーバーフローしているかどうか
 */
export const isOverflow =
  <V>(node: BTreeNode<V>) =>
  (minimumDegree: BaseData.BTreeRootMinimumDegree): boolean => {
    return node.keys.length > 2 * minimumDegree - 1;
  };
