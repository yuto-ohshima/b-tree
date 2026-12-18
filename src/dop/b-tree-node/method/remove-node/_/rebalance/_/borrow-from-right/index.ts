import type { BTreeNode } from "@dop/b-tree-node/data";
import { elementAt } from "@util";

/**
 * 右の兄弟 children[i + 1] から、親を経由してキーを1つ children[i] に移す
 */
export const borrowFromRight =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const child = elementAt(i)(node.children);
    const right = elementAt(i + 1)(node.children);

    const nextChild: BTreeNode<V> = {
      ...child,
      keys: [...child.keys, elementAt(i)(node.keys)],
      values: [...child.values, elementAt(i)(node.values)],
      children: [...child.children, ...right.children.slice(0, 1)],
    };
    const nextRight: BTreeNode<V> = {
      ...right,
      keys: right.keys.slice(1),
      values: right.values.slice(1),
      children: right.children.slice(1),
    };
    return {
      ...node,
      keys: node.keys.with(i, elementAt(0)(right.keys)),
      values: node.values.with(i, elementAt(0)(right.values)),
      children: node.children.toSpliced(i, 2, nextChild, nextRight),
    };
  };
