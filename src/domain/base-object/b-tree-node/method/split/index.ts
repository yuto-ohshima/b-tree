import type * as BaseData from "../../../../base-data";
import type { BTreeNode } from "../..";

/**
 * ノードがオーバーフローした場合の分割結果
 */
type Result<V> = {
  /**
   * 分割されたキーのうち、親ノードに格納される中央のキー
   */
  middleKey: BaseData.BTreeNodeKey;
  /**
   * 分割された値のうち、親ノードに格納される中央の値
   */
  middleValue: V;
  /**
   * 分割された左のノード
   */
  left: BTreeNode<V>;
  /**
   * 分割された右のノード
   */
  right: BTreeNode<V>;
};

/**
 * ノードを分割する
 *
 * @param node 分割するノード
 *
 * @returns 分割結果
 */
export const split = <V>(node: BTreeNode<V>): Result<V> => {
  const mid = Math.floor(node.keys.length / 2);
  return {
    middleKey: node.keys[mid],
    middleValue: node.values[mid],
    left: {
      keys: node.keys.slice(0, mid),
      values: node.values.slice(0, mid),
      children: node.children.slice(0, mid + 1),
      leaf: node.leaf,
    },
    right: {
      keys: node.keys.slice(mid + 1),
      values: node.values.slice(mid + 1),
      children: node.children.slice(mid + 1),
      leaf: node.leaf,
    },
  };
};
