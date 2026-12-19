import type { InsertedSplitBTreeNode, Parts } from "@dop/b-tree-node/data";
import { buildNode } from "@dop/b-tree-node/method/build-node";
import { elementAt } from "@util";

/**
 * あふれたノードを、真ん中の組で左右に分ける
 *
 * @example
 * // 4個のキーの真ん中（0 から数えて2番目）にある 3 で分ける
 * splitNode({ entries: [1 | 2 | 3 | 4], children: [] });
 * // => { kind: "split", middle: 3, left: [1 | 2], right: [4] }
 */
export const splitNode = <V>({
  entries,
  children,
}: Parts<V>): InsertedSplitBTreeNode<V> => {
  const mid = Math.floor(entries.length / 2);
  return {
    kind: "split",
    middle: elementAt(mid)(entries),
    left: buildNode({
      entries: entries.slice(0, mid),
      children: children.slice(0, mid + 1),
    }),
    right: buildNode({
      entries: entries.slice(mid + 1),
      children: children.slice(mid + 1),
    }),
  };
};
