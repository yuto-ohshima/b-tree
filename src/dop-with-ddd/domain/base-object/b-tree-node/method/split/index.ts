import type * as BaseData from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";
import { elementAt } from "@util";

/**
 * ノードを2つに分けた結果
 */
type Result<V> = {
  /**
   * 真ん中のキー。親に上げる
   */
  readonly middleKey: BaseData.BTreeNodeKey;
  /**
   * 真ん中のキーに対応する値
   */
  readonly middleValue: V;
  /**
   * 真ん中より左のキー・値・子を持つノード
   */
  readonly left: BTreeNode<V>;
  /**
   * 真ん中より右のキー・値・子を持つノード
   */
  readonly right: BTreeNode<V>;
};

/**
 * ノードを、真ん中のキーを境に左右2つのノードに分ける
 *
 * insert で、キーがあふれたノードを分けるときに使う。
 *
 * @param node 分けるノード
 *
 * @returns 真ん中のキーと値、左右のノード
 */
export const split = <V>(node: BTreeNode<V>): Result<V> => {
  const mid = Math.floor(node.keys.length / 2);
  return {
    middleKey: elementAt(mid)(node.keys),
    middleValue: elementAt(mid)(node.values),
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
