import type { BTreeNodeKey } from "@dop-with-ddd/domain/base-data/value/b-tree/node/key";
import { comp } from "../comp";

/**
 * 2つのキーが同じかどうかを返す
 *
 * target が undefined のとき（配列の範囲外を読んだとき）は false を返す。
 *
 * @param target 比べるキー。配列の範囲外を読んだときは undefined
 * @param base 基準にするキー
 *
 * @returns 同じなら true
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
