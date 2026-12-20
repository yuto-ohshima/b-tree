import { Calculation } from "@dop/b-tree-node/method/remove-node/calculation";
import type { StateMachine } from "@dop/b-tree-node/method/remove-node/workflow/state-machine";
import { elementAt } from "@util";

/**
 * 内部ノードの key の直前の組（左の子の下で一番大きい組）を探す
 * 内部ノードに key があるとき以外の状態なら、例外を投げる
 * 木が壊れていて子や組を読めなければ、例外を投げる
 *
 * @example
 * // [1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * //        [3]
 * //    ┌────┴───┐
 * // [1 | 2]    [4]
 * findPredecessor({ kind: "KeyLocatedInInternal", node: 根, index: 0 });
 * // => { kind: "PredecessorFound", node: 根, index: 0, predecessor: 2 }
 */
export const findPredecessor: StateMachine.FindPredecessor = (state) => {
  if (state.kind !== "KeyLocatedInInternal") {
    throw new Error("Invalid state");
  }

  const leaf = Calculation.rightmostLeaf(
    elementAt(state.index)(state.node.children),
  );
  return {
    kind: "PredecessorFound",
    node: state.node,
    index: state.index,
    predecessor: elementAt(leaf.entries.length - 1)(leaf.entries),
  };
};
