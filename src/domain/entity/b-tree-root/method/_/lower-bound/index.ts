import type { BTreeNodeKey } from "../../../../../base-data";
import { comp } from "../comp";

/**
 * 二分探索で、key 以上で最初の位置を探す
 *
 * @param keys キーの配列
 * @param key 探すキー
 *
 * @returns key 以上で最初の位置
 */
export const lowerBound = (
  keys: Array<BTreeNodeKey>,
  key: BTreeNodeKey,
): number => {
  return search(keys, key)(0, keys.length);
};

/**
 * 二分探索で、key 以上で最初の位置を探す
 *
 * @param keys キーの配列
 * @param key 探すキー
 *
 * @param lo 探索の左端
 * @param hi 探索の右端
 *
 * @returns key 以上で最初の位置
 */
const search =
  (keys: Array<BTreeNodeKey>, key: BTreeNodeKey) =>
  (lo: number, hi: number): number => {
    if (lo >= hi) {
      return lo;
    }

    const mid = Math.floor((lo + hi) / 2);
    const nextSearch = search(keys, key);

    return comp(keys[mid], key) < 0
      ? /**
         * keys[mid] は key より小さいので、右側（mid を含まない）を探す
         */
        nextSearch(mid + 1, hi)
      : /**
         * keys[mid] は key 以上なので、左側（mid を含む）を探す
         */
        nextSearch(lo, mid);
  };
