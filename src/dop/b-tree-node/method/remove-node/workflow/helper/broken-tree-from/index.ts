import type { BrokenTree } from "@dop/b-tree-node/method/remove-node/workflow/state";

/**
 * 投げられた例外を、木が壊れていたという失敗の値にする
 *
 * @example
 * brokenTreeFrom(new Error("2 番目の要素がありません（要素は 1 個）"));
 * // => { kind: "broken-tree", message: "2 番目の要素がありません（要素は 1 個）" }
 */
export const brokenTreeFrom = (error: unknown): BrokenTree => {
  return {
    kind: "broken-tree",
    message: error instanceof Error ? error.message : String(error),
  };
};
