import type { BTree } from "@dop/b-tree/data";
import { searchNode } from "@dop/b-tree-node";
import type { Key } from "@dop/key";

/**
 * key に対応する値を返す
 *
 * @returns 見つからなければ undefined
 *
 * @example
 * const tree = [insert(1, "a"), insert(2, "b")].reduce(
 *   (acc, op) => op(acc),
 *   init<string>({ minimumDegree: 2 }),
 * );
 * search(2)(tree); // => "b"
 * search(3)(tree); // => undefined
 */
export const search =
  (key: Key) =>
  <V>(tree: BTree<V>): V | undefined => {
    return searchNode(key)(tree.root);
  };
