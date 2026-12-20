import { rightmostLeaf } from "@dop/b-tree-node/method/remove-node/calculation";
import type * as StateMachine from "@dop/b-tree-node/method/remove-node/workflow/state-machine";
import { equal, lowerBound } from "@dop/key";
import { elementAt } from "@util";

/**
 * 最初の段階：このノードで key を探す
 * 「key があるか」と「葉か」の判定は、ここだけで行う
 * 木が壊れていて子や組を読めなければ、例外を投げる
 *
 * @example
 * // [1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * //        [3]
 * //    ┌────┴───┐
 * // [1 | 2]    [4]
 * initialize(3)(根);
 * // => { kind: "FoundInInternal", index: 0, child: [1 | 2], predecessor: 2 }
 * initialize(4)(根);
 * // => { kind: "DelegatedToChild", key: 4, index: 1, child: [4] }
 * initialize(1)([1 | 2]);
 * // => { kind: "FoundInLeaf", index: 0 }
 * initialize(9)([4]);
 * // => { kind: "NotFound" }
 */
export const initialize: StateMachine.Initialize = (key) => (node) => {
  const index = lowerBound(key)(node.entries.map((entry) => entry.key));
  const found = equal(node.entries[index]?.key, key);
  switch (node.kind) {
    case "leaf":
      return found
        ? { kind: "FoundInLeaf", node, index }
        : { kind: "NotFound", node };
    case "internal": {
      const child = elementAt(index)(node.children);

      if (!found) {
        return { kind: "DelegatedToChild", node, key, index, child };
      }

      const leaf = rightmostLeaf(child);
      return {
        kind: "FoundInInternal",
        node,
        index,
        child,
        predecessor: elementAt(leaf.entries.length - 1)(leaf.entries),
      };
    }
    default:
      throw new Error("Invalid node kind");
  }

  // if (node.kind === "leaf") {
  //   return found
  //     ? { kind: "FoundInLeaf", node, index }
  //     : { kind: "NotFound", node };
  // }

  // const child = elementAt(index)(node.children);
  // if (!found) {
  //   return { kind: "DelegatedToChild", node, key, index, child };
  // }
  // const leaf = rightmostLeaf(child);
  // return {
  //   kind: "FoundInInternal",
  //   node,
  //   index,
  //   child,
  //   predecessor: elementAt(leaf.entries.length - 1)(leaf.entries),
  // };
};
