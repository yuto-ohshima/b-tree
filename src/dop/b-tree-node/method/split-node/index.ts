import type { BTreeNode, Split } from "@dop/b-tree-node/data";
import { elementAt } from "@util";

/**
 * ノードを真ん中のキーで左右に分ける
 */
export const splitNode = <V>(node: BTreeNode<V>): Split<V> => {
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
