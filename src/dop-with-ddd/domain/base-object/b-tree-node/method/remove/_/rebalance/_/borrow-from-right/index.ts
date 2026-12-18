import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";
import { elementAt } from "@util";

/**
 * 右の兄弟からキーを1個借りる（左回転）
 *
 * 親の i 番目のキーを子の末尾に下ろし、右の兄弟の最初のキーを親の i 番目に上げる。
 * 右の兄弟が葉でなければ、最初の子も一緒に移す。
 *
 * @param i キーが足りない子の位置
 * @param node 親ノード
 *
 * @returns 借りた後の親ノード
 */
export const borrowFromRight =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const childNode = elementAt(i)(node.children);
    const rightNode = elementAt(i + 1)(node.children);

    /**
     * 子の末尾に、親から下ろしたキーと値、右の兄弟から外した子を加える
     */
    const nextChildNode: BTreeNode<V> = {
      ...childNode,
      keys: [...childNode.keys, elementAt(i)(node.keys)],
      values: [...childNode.values, elementAt(i)(node.values)],
      /**
       * 右の兄弟が葉なら children は空なので、子は移らない
       */
      children: [...childNode.children, ...rightNode.children.slice(0, 1)],
    };
    /**
     * 右の兄弟から、最初のキー・値・子を外す
     */
    const nextRightNode: BTreeNode<V> = {
      ...rightNode,
      keys: rightNode.keys.slice(1),
      values: rightNode.values.slice(1),
      children: rightNode.children.slice(1),
    };

    return {
      ...node,
      keys: node.keys.with(i, elementAt(0)(rightNode.keys)),
      values: node.values.with(i, elementAt(0)(rightNode.values)),
      children: node.children.toSpliced(i, 2, nextChildNode, nextRightNode),
    };
  };
