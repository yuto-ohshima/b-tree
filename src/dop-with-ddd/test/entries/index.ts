import type { BTreeNode, BTreeNodeKey } from "@dop-with-ddd/domain";

/**
 * 木を左から順にたどり、キーと値の組を昇順に並べて返す
 */
export const entries = <V>(node: BTreeNode<V>): Array<[BTreeNodeKey, V]> =>
  node.leaf
    ? node.keys.map((key, i) => [key, node.values[i] as V])
    : node.children.flatMap((child, i) => [
        ...entries(child),
        ...(i < node.keys.length
          ? [[node.keys[i], node.values[i]] as [BTreeNodeKey, V]]
          : []),
      ]);
