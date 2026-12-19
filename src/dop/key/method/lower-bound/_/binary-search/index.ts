import type { Key } from "@dop/key/data";
import { compare } from "@dop/key/method/compare";
import { elementAt } from "@util";

/**
 * keys[lo] 〜 keys[hi - 1] の範囲で、key 以上の値が初めて現れる位置を返す
 *
 * @example
 * // keys[0] 〜 keys[2] の範囲で、4 以上のキーが初めて現れる位置を探す
 * binarySearch([1, 3, 5], 4)(0, 3); // => 2
 */
export const binarySearch =
  (keys: ReadonlyArray<Key>, key: Key) =>
  (lo: number, hi: number): number => {
    if (lo >= hi) {
      return lo;
    }

    const mid = Math.floor((lo + hi) / 2);
    const next = binarySearch(keys, key);
    return compare(elementAt(mid)(keys), key) < 0
      ? next(mid + 1, hi) // keys[mid] は key より小さいので、右側（mid を含まない）を探す
      : next(lo, mid); // keys[mid] は key 以上なので、左側（mid を含む）を探す
  };
