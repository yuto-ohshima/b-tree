import * as BaseData from "../../../../base-data";
import type * as BaseObject from "../../../../base-object";
import type { BTreeRoot } from "../..";

/**
 * B-tree からキーを探す
 *
 * @param root 探す B-tree のルート
 * @param key 探すキー
 *
 * @returns キーに対応する値。キーが見つからない場合は undefined。
 */
export const search =
  <V>(root: BTreeRoot<V>) =>
  (key: BaseData.BTreeNodeKey): V | undefined => {
    return searchNode(key)(root.root);
  };

/**
 * B-tree のノードとその子孫からキーを探す
 *
 * @param key 探すキー
 * @param node 探すノード
 *
 * @returns キーに対応する値。キーが見つからない場合は undefined。
 */
const searchNode =
  (key: BaseData.BTreeNodeKey) =>
  <V>(node: BaseObject.BTreeNode<V>): V | undefined => {
    const i = BaseData.BTreeNodeKeyMethod.lowerBound(node.keys, key);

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
    return searchNode(key)(node.children[i]);
  };
