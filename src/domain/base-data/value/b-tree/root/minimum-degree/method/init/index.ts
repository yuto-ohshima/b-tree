import type { BTreeRootMinimumDegree } from "../..";
import { BTreeRootMinimumDegreeLowerBound } from "../../_";

/**
 * B-tree ルートの最小次数の初期化
 */
export const init = (props: number): BTreeRootMinimumDegree => {
  if (!Number.isInteger(props) || props < BTreeRootMinimumDegreeLowerBound) {
    throw new Error(
      `最小次数は${BTreeRootMinimumDegreeLowerBound}以上の整数でなければなりません`,
    );
  }

  return props as BTreeRootMinimumDegree;
};
