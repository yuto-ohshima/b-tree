import type { Parts } from "@dop/b-tree-node/data";

/**
 * キーが下限（t - 1 個）を下回っているか
 *
 * @example
 * // t = 2 なら、根以外のノードのキーは1個以上
 * isUnderflow(2)({ entries: [], children: [] }); // => true
 * isUnderflow(2)({ entries: [1], children: [] }); // => false
 * // t = 3 なら、2個以上
 * isUnderflow(3)({ entries: [1], children: [] }); // => true
 */
export const isUnderflow =
  (minimumDegree: number) =>
  <V>(parts: Parts<V>): boolean => {
    return parts.entries.length < minimumDegree - 1;
  };
