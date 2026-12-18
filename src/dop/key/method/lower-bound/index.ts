import type { Key } from "@dop/key/data";
import { binarySearch } from "./_";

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
