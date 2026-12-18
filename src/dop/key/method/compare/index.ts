import type { Key } from "@dop/key/data";

/**
 * 2つのキーの大小を比べる
 *
 * @returns target が小さければ -1、等しければ 0、大きければ 1
 */
export const compare = (target: Key, base: Key): -1 | 0 | 1 => {
  if (target === base) {
    return 0;
  }
  return target < base ? -1 : 1;
};
