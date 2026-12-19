import type { Key } from "@dop/key/data";

/**
 * 2つのキーの大小を比べる
 *
 * @returns target が小さければ -1、等しければ 0、大きければ 1
 *
 * @example
 * compare(1, 2); // => -1（1 は 2 より小さい）
 * compare(2, 2); // => 0（等しい）
 * compare(3, 2); // => 1（3 は 2 より大きい）
 */
export const compare = (target: Key, base: Key): -1 | 0 | 1 => {
  if (target === base) {
    return 0;
  }
  return target < base ? -1 : 1;
};
