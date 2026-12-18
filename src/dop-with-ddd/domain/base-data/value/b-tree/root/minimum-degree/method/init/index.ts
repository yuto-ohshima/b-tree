import type { BTreeRootMinimumDegree } from "@dop-with-ddd/domain/base-data/value/b-tree/root/minimum-degree";
import { BTreeRootMinimumDegreeLowerBound } from "@dop-with-ddd/domain/base-data/value/b-tree/root/minimum-degree/_";

/**
 * 数値が最小次数として使えるか確かめ、最小次数の型にして返す
 *
 * @param props 最小次数にする数値
 *
 * @returns 最小次数
 *
 * @throws {Error} props が2以上の整数でないとき
 */
export const init = (props: number): BTreeRootMinimumDegree => {
  if (!Number.isInteger(props) || props < BTreeRootMinimumDegreeLowerBound) {
    throw new Error(
      `最小次数は${BTreeRootMinimumDegreeLowerBound}以上の整数でなければなりません`,
    );
  }

  return props as BTreeRootMinimumDegree;
};
