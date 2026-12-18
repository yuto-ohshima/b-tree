import { BTreeRootMinimumDegreeMethod } from "@dop-with-ddd/domain/base-data";
import { BTreeNodeMethod } from "@dop-with-ddd/domain/base-object";
import type { BTreeRoot } from "@dop-with-ddd/domain/entity/b-tree-root";

type Props = {
  /**
   * 最小次数。2以上の整数
   */
  minimumDegree: number;
};

/**
 * 空の B-tree を作る
 *
 * @param props 最小次数
 *
 * @returns 根が空の葉になっている B-tree
 *
 * @throws {Error} 最小次数が2以上の整数でないとき
 */
export const init = <V>(props: Props): BTreeRoot<V> => {
  return {
    root: BTreeNodeMethod.init<V>(),
    minimumDegree: BTreeRootMinimumDegreeMethod.init(props.minimumDegree),
  };
};
