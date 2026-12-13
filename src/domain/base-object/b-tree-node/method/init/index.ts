import type { BTreeNodeLeaf } from "../../../../base-data";
import type { BTreeNode } from "../..";

/**
 * ノードの初期化
 */
export const init = <V>(leaf?: BTreeNodeLeaf): BTreeNode<V> => {
  return {
    keys: [],
    values: [],
    children: [],
    leaf: leaf ?? true,
  };
};
