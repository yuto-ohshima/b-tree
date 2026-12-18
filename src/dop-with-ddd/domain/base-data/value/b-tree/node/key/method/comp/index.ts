import type { BTreeNodeKey } from "@dop-with-ddd/domain/base-data/value/b-tree/node/key";

type Result = -1 | 0 | 1;

/**
 * 2つのキーを比べ、target が base より小さいか・同じか・大きいかを返す
 *
 * 比べるだけで、その結果を使って探索を進めたり値を上書きしたりはしない。
 * undefined は受け取れないため、配列の範囲外を読むかもしれないときは equal を使う。
 *
 * @param target 比べるキー
 * @param base 基準にするキー
 *
 * @returns
 * - -1: target が base より小さい（例: comp(1, 2)）
 * - 0: target と base が同じ（例: comp(2, 2)）
 * - 1: target が base より大きい（例: comp(3, 2)）
 */
export const comp = (target: BTreeNodeKey, base: BTreeNodeKey): Result => {
  if (target === base) {
    return 0;
  }

  return target < base ? -1 : 1;
};
