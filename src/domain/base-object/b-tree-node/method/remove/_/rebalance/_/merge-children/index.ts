import type { BTreeNode } from "../../../../../..";
import { merge } from "../merge";

/**
 * j 番目と j + 1 番目の子を、間にある親の j 番目のキーを下ろして1つにまとめる
 *
 * @param j 左の子の位置（間にある親のキーの位置と同じ）
 * @param node 親ノード
 *
 * @returns まとめた後の親ノード
 */
export const mergeChildren =
  (j: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    return {
      ...node,
      keys: node.keys.toSpliced(j, 1),
      values: node.values.toSpliced(j, 1),
      children: node.children.toSpliced(
        j,
        2,
        merge(node.keys[j], node.values[j])(
          node.children[j],
          node.children[j + 1],
        ),
      ),
    };
  };
