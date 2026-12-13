import { BTreeRootMinimumDegreeMethod } from "../../../../base-data";
import { BTreeNodeMethod } from "../../../../base-object";
import type { BTreeRoot } from "../..";

type Props = {
  minimumDegree: number;
};

/**
 * B-tree ルートの初期化
 *
 * @throws {Error} 最小次数が2以上の整数でない場合
 */
export const init = <V>(props: Props): BTreeRoot<V> => {
  return {
    root: BTreeNodeMethod.init<V>(),
    minimumDegree: BTreeRootMinimumDegreeMethod.init(props.minimumDegree),
  };
};
