import type { BTreeNodeKey } from "../../../../../base-data";

/**
 * B-tree のキーどうしの大小を比べる比較関数
 *
 * 2つのキーの大小関係だけを返す。
 * 比べた結果をもとに探索を進める・値を上書きするなどの処理は、呼び出し側が行う。
 * undefined は渡せないので、配列の範囲外を読む可能性がある場合は equal を使う。
 *
 * @param target 比べるキー
 * @param base 比較の基準になるキー
 *
 * @returns target と base の大小関係
 * - -1: target のほうが小さい
 *   - 理由: target < base のとき
 *   - 例: comp(1, 2)
 * - 0: target と base が同じキー
 *   - 理由: target と base の値が等しいとき
 *   - 例: comp(2, 2)
 * - 1: target のほうが大きい
 *   - 理由: target > base のとき
 *   - 例: comp(3, 2)
 */
export const comp = (target: BTreeNodeKey, base: BTreeNodeKey): number => {
  if (target === base) {
    return 0;
  }

  return target < base ? -1 : 1;
};
