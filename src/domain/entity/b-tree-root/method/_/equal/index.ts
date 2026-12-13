import type { BTreeNodeKey } from "../../../../../base-data";
import { comp } from "../comp";

/**
 * キーが等しいかどうかを判定する
 *
 * @param target 比べるキー。配列の範囲外を読んだ場合は undefined
 * @param base 比較の基準になるキー
 *
 * @returns target と base が等しいかどうか
 */
export const equal = (
  target: BTreeNodeKey | undefined,
  base: BTreeNodeKey,
): boolean => {
  if (target === undefined) {
    return false;
  }

  return comp(target, base) === 0;
};
