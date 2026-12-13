import { isNullOrUndefined } from "../is-null-or-undefined";

/**
 * 値が null でも undefined でもなければ true を返す
 *
 * true のとき、value の型から null と undefined が外れる。
 *
 * @param value 調べる値
 *
 * @returns value が null でも undefined でもなければ true
 */
export const exist = <T>(value: T | null | undefined): value is T => {
  return !isNullOrUndefined(value);
};
