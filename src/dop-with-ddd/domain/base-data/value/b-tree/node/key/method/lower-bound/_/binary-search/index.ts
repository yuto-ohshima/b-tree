import type { BTreeNodeKey } from "@dop-with-ddd/domain/base-data/value/b-tree/node/key";
import { comp } from "@dop-with-ddd/domain/base-data/value/b-tree/node/key/method/comp";
import { elementAt } from "@util";

/**
 * keys の lo 以上 hi 未満の範囲を半分ずつ絞り込み、key 以上の値が初めて現れる位置を返す
 *
 * @param keys 昇順に並んだキーの配列
 * @param key 探すキー
 *
 * @param lo 範囲の左端（この位置を含む）
 * @param hi 範囲の右端（この位置を含まない）
 *
 * @returns key 以上の値が初めて現れる位置
 */
export const binarySearch =
  (keys: ReadonlyArray<BTreeNodeKey>, key: BTreeNodeKey) =>
  (lo: number, hi: number): number => {
    if (lo >= hi) {
      return lo;
    }

    const mid = Math.floor((lo + hi) / 2);
    const nextSearch = binarySearch(keys, key);
    return comp(elementAt(mid)(keys), key) < 0
      ? /**
         * keys[mid] が key より小さいので、答えは mid より右にある
         */
        nextSearch(mid + 1, hi)
      : /**
         * keys[mid] が key 以上なので、答えは mid か、それより左にある
         */
        nextSearch(lo, mid);
  };
