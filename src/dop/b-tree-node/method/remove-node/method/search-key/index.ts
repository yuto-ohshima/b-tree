import type { BTreeNode } from "@dop/b-tree-node/data";
import type {
  RemoveNodeError,
  SearchedKey,
} from "@dop/b-tree-node/method/remove-node/state";
import { equal, type Key, lowerBound } from "@dop/key";
import { Result } from "@praha/byethrow";
import { elementAt } from "@util";
import { rightmostLeaf } from "../rightmost-leaf";
import { toBrokenTree } from "../to-broken-tree";

/**
 * このノードで key を探す
 * 「key があるか」と「葉か」の判定は、ここだけで行う
 * 木が壊れていて子や組を読めなければ、broken-tree で失敗する
 *
 * @example
 * // [1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * //        [3]
 * //    ┌────┴───┐
 * // [1 | 2]    [4]
 * searchKey(3)(根);
 * // => 成功 { kind: "found-in-internal", index: 0, child: [1 | 2], predecessor: 2 }
 * searchKey(4)(根);
 * // => 成功 { kind: "delegated-to-child", key: 4, index: 1, child: [4] }
 * searchKey(1)([1 | 2]);
 * // => 成功 { kind: "found-in-leaf", index: 0 }
 * searchKey(9)([4]);
 * // => 成功 { kind: "not-found" }
 */
export const searchKey =
  (key: Key) =>
  <V>(node: BTreeNode<V>): Result.Result<SearchedKey<V>, RemoveNodeError> => {
    return Result.try({
      try: (): SearchedKey<V> => {
        const index = lowerBound(key)(node.entries.map((entry) => entry.key));
        const found = equal(node.entries[index]?.key, key);

        if (node.kind === "leaf") {
          return found
            ? { kind: "found-in-leaf", node, index }
            : { kind: "not-found", node };
        }

        const child = elementAt(index)(node.children);
        if (!found) {
          return { kind: "delegated-to-child", node, key, index, child };
        }
        const leaf = rightmostLeaf(child);
        return {
          kind: "found-in-internal",
          node,
          index,
          child,
          predecessor: elementAt(leaf.entries.length - 1)(leaf.entries),
        };
      },
      catch: toBrokenTree,
    });
  };
