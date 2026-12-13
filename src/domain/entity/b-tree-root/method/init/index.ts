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
export const init = <K, V>(props: Props): BTreeRoot<K, V> => {
  return {
    root: BTreeNodeMethod.init<K, V>(),
    minimumDegree: BTreeRootMinimumDegreeMethod.init(props.minimumDegree),
  };
};
