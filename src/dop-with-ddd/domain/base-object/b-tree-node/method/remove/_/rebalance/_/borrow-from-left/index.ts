import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";
import { elementAt } from "@util";

/**
 * 左の兄弟からキーを1個借りる（右回転）
 *
 * 親の i - 1 番目のキーを子の先頭に下ろし、左の兄弟の最後のキーを親の i - 1 番目に上げる。
 * 左の兄弟が葉でなければ、最後の子も一緒に移す。
 *
 * @param i キーが足りない子の位置
 * @param node 親ノード
 *
 * @returns 借りた後の親ノード
 */
export const borrowFromLeft =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const leftNode = elementAt(i - 1)(node.children);
    /**
     * 左の兄弟から、最後のキー・値・子を外す
     */
    const nextLeftNode: BTreeNode<V> = {
      ...leftNode,
      keys: leftNode.keys.slice(0, -1),
      values: leftNode.values.slice(0, -1),
      children: leftNode.children.slice(0, -1),
    };

    const childNode = elementAt(i)(node.children);
    /**
     * 子の先頭に、親から下ろしたキーと値、左の兄弟から外した子を加える
     */
    const nextChildNode: BTreeNode<V> = {
      ...childNode,
      keys: [elementAt(i - 1)(node.keys), ...childNode.keys],
      values: [elementAt(i - 1)(node.values), ...childNode.values],
      /**
       * 左の兄弟が葉なら children は空なので、子は移らない
       */
      children: [...leftNode.children.slice(-1), ...childNode.children],
    };

    const lastKey = leftNode.keys.length - 1;
    return {
      ...node,
      keys: node.keys.with(i - 1, elementAt(lastKey)(leftNode.keys)),
      values: node.values.with(i - 1, elementAt(lastKey)(leftNode.values)),
      children: node.children.toSpliced(i - 1, 2, nextLeftNode, nextChildNode),
    };
  };
