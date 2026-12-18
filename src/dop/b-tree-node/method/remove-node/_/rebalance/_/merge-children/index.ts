import type { BTreeNode } from "@dop/b-tree-node/data";
import { elementAt } from "@util";

/**
 * children[j] と children[j + 1] を、間の keys[j] を挟んで1つのノードにする
 */
export const mergeChildren =
  (j: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const left = elementAt(j)(node.children);
    const right = elementAt(j + 1)(node.children);
    const merged: BTreeNode<V> = {
      keys: [...left.keys, elementAt(j)(node.keys), ...right.keys],
      values: [...left.values, elementAt(j)(node.values), ...right.values],
      children: [...left.children, ...right.children],
      leaf: left.leaf,
    };
    return {
      ...node,
      keys: node.keys.toSpliced(j, 1),
      values: node.values.toSpliced(j, 1),
      children: node.children.toSpliced(j, 2, merged),
    };
  };
