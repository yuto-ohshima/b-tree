import { elementAt } from "@util";
import type { Key } from "../data";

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

/**
 * 2つのキーが等しいかどうか
 *
 * target は配列の範囲外を読んだときに undefined になるので、そのときは等しくないとする。
 */
export const equal = (target: Key | undefined, base: Key): boolean => {
  return target !== undefined && compare(target, base) === 0;
};

/**
 * 昇順に並んだ keys の中で、key 以上の値が初めて現れる位置を二分探索で返す
 *
 * key と同じキーがあればその位置を、なければ key を差し込むべき位置を返す。
 * すべてのキーが key より小さいときは keys.length を返す。
 */
export const lowerBound =
  (key: Key) =>
  (keys: ReadonlyArray<Key>): number => {
    return binarySearch(keys, key)(0, keys.length);
  };

/**
 * keys[lo] 〜 keys[hi - 1] の範囲で、key 以上の値が初めて現れる位置を返す
 */
const binarySearch =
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
