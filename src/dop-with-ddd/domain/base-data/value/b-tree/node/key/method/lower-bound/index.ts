import type { BTreeNodeKey } from "@dop-with-ddd/domain/base-data/value/b-tree/node/key";
import { binarySearch } from "./_";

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
  (keys: ReadonlyArray<BTreeNodeKey>): number => {
    return binarySearch(keys, key)(0, keys.length);
  };
