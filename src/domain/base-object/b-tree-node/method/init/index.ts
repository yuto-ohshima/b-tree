import type * as BaseData from "../../../../base-data";
import type { BTreeNode } from "../..";

/**
 * キーも子も持たない空のノードを作る
 *
 * @param leaf 葉として作るかどうか。省略すると葉になる
 *
 * @returns 空のノード
 */
export const init = <V>(leaf?: BaseData.BTreeNodeLeaf): BTreeNode<V> => {
  return {
    keys: [],
    values: [],
    children: [],
    leaf: leaf ?? true,
  };
};
