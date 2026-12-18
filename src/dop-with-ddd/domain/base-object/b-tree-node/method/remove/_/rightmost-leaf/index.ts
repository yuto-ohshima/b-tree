import type { BTreeNode } from "@dop-with-ddd/domain/base-object";
import { elementAt } from "@util";

/**
 * 一番右の子をたどって、一番右の葉を返す
 *
 * この葉の最後のキーが、受け取ったノードとその子孫の中で一番大きいキーになる。
 *
 * @param node たどり始めるノード
 *
 * @returns 一番右の葉
 */
export const rightmostLeaf = <V>(node: BTreeNode<V>): BTreeNode<V> => {
  /**
   * 葉に着いたので、このノードを返す
   */
  if (node.leaf) {
    return node;
  }

  /**
   * 一番右の子に下りて、さらにたどる
   */
  return rightmostLeaf(elementAt(node.children.length - 1)(node.children));
};
