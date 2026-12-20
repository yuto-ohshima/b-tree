import type { StateMachine } from "@dop/b-tree-node/method/remove-node/workflow/state-machine";
import { equal, lowerBound } from "@dop/key";

/**
 * 最初の段階：このノードのどこに key があるかを調べる
 * 「key があるか」と「葉か」の判定は、ここだけで行う
 *
 * @example
 * // [1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * //        [3]
 * //    ┌────┴───┐
 * // [1 | 2]    [4]
 * locateKey(1)([1 | 2]);
 * // => { kind: "KeyInLeaf", node: [1 | 2], index: 0 }
 * locateKey(9)([4]);
 * // => { kind: "KeyNotInLeaf", node: [4] }
 * locateKey(3)(根);
 * // => { kind: "KeyInInternal", node: 根, index: 0 }
 * locateKey(4)(根);
 * // => { kind: "KeyBelowChild", node: 根, key: 4, index: 1 }
 */
export const locateKey: StateMachine.LocateKey = (key) => (node) => {
  const index = lowerBound(key)(node.entries.map((entry) => entry.key));
  const found = equal(node.entries[index]?.key, key);
  switch (node.kind) {
    case "leaf":
      return found
        ? { kind: "KeyInLeaf", node, index }
        : { kind: "KeyNotInLeaf", node };
    case "internal":
      return found
        ? { kind: "KeyInInternal", node, index }
        : { kind: "KeyBelowChild", node, key, index };
    default:
      throw new Error("Invalid node kind");
  }
};
