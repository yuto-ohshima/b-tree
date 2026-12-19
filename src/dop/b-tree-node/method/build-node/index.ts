import type { BTreeNode, Parts } from "@dop/b-tree-node/data";
import { toNonEmpty } from "@util";

/**
 * 組み立て途中のノードを、BTreeNode にする
 *
 * 子がなければ葉、子があれば内部ノードにする
 *
 * @throws {Error} 子があるのに、子の数が entries.length + 1 でないとき（内部ノードのキーが0個のときを含む）
 *
 * @example
 * // [1 | 2] はキー 1 と 2 を持つノード（値は省略）
 * buildNode({ entries: [1 | 2], children: [] });
 * // => 葉 [1 | 2]
 *
 * buildNode({ entries: [2], children: [[1], [3]] });
 * // => 内部ノード
 * //      [2]
 * //    ┌──┴──┐
 * //   [1]   [3]
 *
 * buildNode({ entries: [], children: [[1 | 3]] });
 * // => 例外（内部ノードなのにキーがない）
 */
export const buildNode = <V>({ entries, children }: Parts<V>): BTreeNode<V> => {
  if (children.length === 0) {
    return { kind: "leaf", entries };
  }
  if (children.length !== entries.length + 1) {
    throw new Error(
      `子の数（${children.length}）が、キーの数（${entries.length}）+ 1 になっていません`,
    );
  }
  return { kind: "internal", entries: toNonEmpty(entries), children };
};
