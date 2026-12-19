import type { Parts } from "@dop/b-tree-node/data";

/**
 * キーが上限（2t - 1 個）を超えているか
 *
 * @example
 * // t = 2 なら、キーは3個まで
 * isOverflow(2)({ entries: [1 | 2 | 3], children: [] }); // => false
 * isOverflow(2)({ entries: [1 | 2 | 3 | 4], children: [] }); // => true
 */
export const isOverflow =
  (minimumDegree: number) =>
  <V>(parts: Parts<V>): boolean => {
    return parts.entries.length > 2 * minimumDegree - 1;
  };
