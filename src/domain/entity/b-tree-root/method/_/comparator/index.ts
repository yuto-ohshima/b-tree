/**
 * 比較関数
 */
export const comparator = <K>(a: K, b: K): number => {
  return a < b ? -1 : a > b ? 1 : 0;
};
