import type { BTreeNode } from "@dop/b-tree-node/data";
import { elementAt } from "@util";

/**
 * 左の兄弟 children[i - 1] から、親を経由してキーを1つ children[i] に移す
 */
export const borrowFromLeft =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const left = elementAt(i - 1)(node.children);
    const child = elementAt(i)(node.children);
    const last = left.keys.length - 1;

    const nextLeft: BTreeNode<V> = {
      ...left,
      keys: left.keys.slice(0, -1),
      values: left.values.slice(0, -1),
      children: left.children.slice(0, -1),
    };
    const nextChild: BTreeNode<V> = {
      ...child,
      keys: [elementAt(i - 1)(node.keys), ...child.keys],
      values: [elementAt(i - 1)(node.values), ...child.values],
      children: [...left.children.slice(-1), ...child.children],
    };
    return {
      ...node,
      keys: node.keys.with(i - 1, elementAt(last)(left.keys)),
      values: node.values.with(i - 1, elementAt(last)(left.values)),
      children: node.children.toSpliced(i - 1, 2, nextLeft, nextChild),
    };
  };
