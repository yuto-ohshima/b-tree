import * as BaseData from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";
import { elementAt } from "@util";

/**
 * ノードとその子孫から key を探し、対応する値を返す
 *
 * @param key 探すキー
 * @param node 探し始めるノード
 *
 * @returns key に対応する値。見つからなければ undefined
 */
export const search =
  (key: BaseData.BTreeNodeKey) =>
  <V>(node: BTreeNode<V>): V | undefined => {
    const i = BaseData.BTreeNodeKeyMethod.lowerBound(key)(node.keys);

    /**
     * このノードに key があるので、その値を返す
     */
    if (BaseData.BTreeNodeKeyMethod.equal(node.keys[i], key)) {
      return node.values[i];
    }
    /**
     * 葉まで来ても見つからないので、key は木にない
     */
    if (node.leaf) {
      return undefined;
    }
    /**
     * key があるとすれば children[i] の下なので、そこを探す
     */
    return search(key)(elementAt(i)(node.children));
  };
