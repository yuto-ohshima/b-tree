import type { BTreeNode, Key } from "@dop";

/**
 * 木を左から順にたどり、キーと値の組を昇順に並べて返す
 */
export const entries = <V>(node: BTreeNode<V>): Array<[Key, V]> =>
  node.kind === "leaf"
    ? node.entries.map(({ key, value }) => [key, value])
    : node.children.flatMap((child, i) => {
        const entry = node.entries[i];
        return [
          ...entries(child),
          ...(entry === undefined
            ? []
            : [[entry.key, entry.value] as [Key, V]]),
        ];
      });
