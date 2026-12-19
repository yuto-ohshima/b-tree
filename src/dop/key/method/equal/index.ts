import type { Key } from "@dop/key/data";
import { compare } from "../compare";

/**
 * 2つのキーが等しいかどうか
 *
 * target は配列の範囲外を読んだときに undefined になるので、そのときは等しくないとする
 *
 * @example
 * equal(2, 2); // => true
 * equal(1, 2); // => false
 * equal(undefined, 2); // => false（配列の範囲外を読んだとき）
 */
export const equal = (target: Key | undefined, base: Key): boolean => {
  return target !== undefined && compare(target, base) === 0;
};
