import type { StateMachine } from "@dop/b-tree-node/method/remove-node/workflow/state-machine";

/**
 * 葉から key の組を消す
 * 葉に key があるとき以外の状態なら、例外を投げる
 *
 * @example
 * // [1 | 2] はキー 1 と 2 を持つ葉（値は省略）
 * removeFromLeaf({ kind: "KeyLocatedInLeaf", node: [1 | 2], index: 0 });
 * // => { kind: "RemovedFromLeaf", parts: { entries: [2], children: [] } }
 */
export const removeFromLeaf: StateMachine.RemoveFromLeaf = (state) => {
  if (state.kind !== "KeyLocatedInLeaf") {
    throw new Error("Invalid state");
  }

  return {
    kind: "RemovedFromLeaf",
    parts: {
      entries: state.node.entries.toSpliced(state.index, 1),
      children: [],
    },
  };
};
