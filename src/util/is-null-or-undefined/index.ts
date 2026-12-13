/**
 * 値が null か undefined なら true を返す
 *
 * @param value 調べる値
 *
 * @returns value が null か undefined なら true
 */
export const isNullOrUndefined = <T>(
  value: T | null | undefined,
): value is null | undefined => {
  return value === null || value === undefined;
};
