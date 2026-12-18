import type { BTreeNode } from "@dop/b-tree-node/data";
import { equal, type Key, lowerBound } from "@dop/key";
import { elementAt } from "@util";

/**
 * key に対応する値を、ノードとその子孫から探す
 *
 * @returns 見つからなければ undefined
 */
export const searchNode =
  (key: Key) =>
  <V>(node: BTreeNode<V>): V | undefined => {
    const i = lowerBound(key)(node.keys);

    if (equal(node.keys[i], key)) {
      return node.values[i];
    }
    if (node.leaf) {
      return undefined;
    }
    return searchNode(key)(elementAt(i)(node.children));
  };
