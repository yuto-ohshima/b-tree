import type { Key } from "@dop/key/data";
import { binarySearch } from "./_";

/**
 * 昇順に並んだ keys の中で、key 以上の値が初めて現れる位置を二分探索で返す
 *
 * key と同じキーがあればその位置を、なければ key を差し込むべき位置を返す
 * すべてのキーが key より小さいときは keys.length を返す
 *
 * @example
 * lowerBound(3)([1, 3, 5]); // => 1（3 と同じキーの位置）
 * lowerBound(4)([1, 3, 5]); // => 2（4 を差し込むなら 3 と 5 の間）
 * lowerBound(9)([1, 3, 5]); // => 3（どのキーより大きいので末尾）
 */
export const lowerBound =
  (key: Key) =>
  (keys: ReadonlyArray<Key>): number => {
    return binarySearch(keys, key)(0, keys.length);
  };
