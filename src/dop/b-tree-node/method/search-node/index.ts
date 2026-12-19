import type { BTreeNode } from "@dop/b-tree-node/data";
import { equal, type Key, lowerBound } from "@dop/key";
import { elementAt } from "@util";

/**
 * key に対応する値を、ノードとその子孫から探す
 *
 * @returns 見つからなければ undefined
 *
 * @example
 * // 次のノードから探す（値は 4 → "d" のように対応している）
 * //        [3]
 * //    ┌────┴────┐
 * // [1 | 2]   [4 | 5]
 * searchNode(4)(node); // => "d"（3 より大きいので右の子に下りて見つける）
 * searchNode(6)(node); // => undefined（右の子の葉まで下りても見つからない）
 */
export const searchNode =
  (key: Key) =>
  <V>(node: BTreeNode<V>): V | undefined => {
    const i = lowerBound(key)(node.entries.map((entry) => entry.key));
    const entry = node.entries[i];

    if (entry !== undefined && equal(entry.key, key)) {
      return entry.value;
    }
    if (node.kind === "leaf") {
      return undefined;
    }
    return searchNode(key)(elementAt(i)(node.children));
  };
