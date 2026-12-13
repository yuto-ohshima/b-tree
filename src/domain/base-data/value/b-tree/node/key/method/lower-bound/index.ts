import type { BTreeNodeKey } from "../..";
import { comp } from "../comp";

/**
 * 昇順に並んだ keys の中で、key 以上の値が初めて現れる位置を二分探索で返す
 *
 * key と同じキーがあればその位置を、なければ key を差し込むべき位置を返す。
 * すべてのキーが key より小さいときは keys.length を返す。
 *
 * @param key 探すキー
 * @param keys 昇順に並んだキーの配列
 *
 * @returns key 以上の値が初めて現れる位置
 */
export const lowerBound =
  (key: BTreeNodeKey) =>
  (keys: Array<BTreeNodeKey>): number => {
    return search(keys, key)(0, keys.length);
  };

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
         * keys[mid] が key より小さいので、答えは mid より右にある
         */
        nextSearch(mid + 1, hi)
      : /**
         * keys[mid] が key 以上なので、答えは mid か、それより左にある
         */
        nextSearch(lo, mid);
  };
