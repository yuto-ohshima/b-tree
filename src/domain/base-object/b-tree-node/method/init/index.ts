import type { BTreeNodeLeaf } from "../../../../base-data";
import type { BTreeNode } from "../..";

/**
 * ノードの初期化
 */
export const init = <K, V>(leaf?: BTreeNodeLeaf): BTreeNode<K, V> => {
  return {
    keys: [],
    values: [],
    children: [],
    leaf: leaf ?? true,
  };
};
