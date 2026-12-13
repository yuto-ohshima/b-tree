import * as BaseData from "../../../../base-data";
import type { BTreeNode } from "../..";

/**
 * ノードとその子孫からキーを探す
 *
 * @param key 探すキー
 * @param node 探すノード
 *
 * @returns キーに対応する値。キーが見つからない場合は undefined。
 */
export const search =
  (key: BaseData.BTreeNodeKey) =>
  <V>(node: BTreeNode<V>): V | undefined => {
    const i = BaseData.BTreeNodeKeyMethod.lowerBound(key)(node.keys);

    /**
     * キーが見つかった場合、その値を返す
     */
    if (BaseData.BTreeNodeKeyMethod.equal(node.keys[i], key)) {
      return node.values[i];
    }
    /**
     * リーフノードの場合、キーが見つからないので undefined を返す
     */
    if (node.leaf) {
      return undefined;
    }
    /**
     * 子ノードに再帰的に探索を行う
     */
    return search(key)(node.children[i]);
  };
