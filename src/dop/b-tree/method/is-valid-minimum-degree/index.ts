import { MINIMUM_DEGREE_LOWER_BOUND } from "@dop/b-tree/data";

/**
 * 最小次数として使える値か（2以上の整数か）
 *
 * データの表現（ただの number）と、その値が満たすべき条件を分けておき、
 * 外から値を受け取るところ（init）でだけ確かめる。
 */
export const isValidMinimumDegree = (value: number): boolean => {
  return Number.isInteger(value) && value >= MINIMUM_DEGREE_LOWER_BOUND;
};
