import type { BTreeNodeKey } from "../../../../base-data";
import type { BTreeNode } from "../../../../base-object";
import type { BTreeRoot } from "../..";
import { equal, lowerBound } from "../_";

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
  (key: BTreeNodeKey): V | undefined => {
    return searchNode(key)(root.root);
  };

/**
 * B-tree のノードとその子孫からキーを探す
 *
 * @param node 探すノード
 * @param key 探すキー
 *
 * @returns キーに対応する値。キーが見つからない場合は undefined。
 */
const searchNode =
  (key: BTreeNodeKey) =>
  <V>(node: BTreeNode<V>): V | undefined => {
    const i = lowerBound(node.keys, key);

    /**
     * キーが見つかった場合、その値を返す
     */
    if (equal(node.keys[i], key)) {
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
