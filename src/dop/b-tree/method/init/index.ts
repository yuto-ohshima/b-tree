import { type BTree, MINIMUM_DEGREE_LOWER_BOUND } from "@dop/b-tree/data";
import { emptyNode } from "@dop/b-tree-node";
import { isValidMinimumDegree } from "../is-valid-minimum-degree";

/**
 * キーを1つも持たない木を返す
 *
 * @throws {Error} 最小次数が2以上の整数でないとき
 *
 * @example
 * init<string>({ minimumDegree: 2 });
 * // => { root: 空の葉, minimumDegree: 2 }
 *
 * init<string>({ minimumDegree: 1 });
 * // => 例外（最小次数は2以上の整数でなければならない）
 */
export const init = <V>({
  minimumDegree,
}: {
  minimumDegree: number;
}): BTree<V> => {
  if (!isValidMinimumDegree(minimumDegree)) {
    throw new Error(
      `最小次数は${MINIMUM_DEGREE_LOWER_BOUND}以上の整数でなければなりません`,
    );
  }
  return { root: emptyNode<V>(), minimumDegree };
};
