import type { InsertedBTreeNode, Parts } from "@dop/b-tree-node/data";

/**
 * children[i] に入れた結果を取り込む
 *
 * 子が収まっていれば子を入れ替えるだけ
 * 分かれていれば、真ん中の組を i の位置に上げ、
 * children[i] を左右の2つに差し替える
 *
 * @example
 * // 親が entries [5]、children [[1 | 2 | 3 | 4 にあふれた子], [6]] を持っていて、
 * // children[0] を分けた結果を取り込む
 * absorbInserted(0, { kind: "split", middle: 2, left: [1], right: [3 | 4] })(parts);
 * // => entries [2 | 5]、children [[1], [3 | 4], [6]]
 * //
 * //         [5]                    [2 | 5]
 * //     ┌────┴────┐   →     ┌───────┼───────┐
 * //  (あふれた子)  [6]       [1]   [3 | 4]   [6]
 */
export const absorbInserted =
  <V>(i: number, child: InsertedBTreeNode<V>) =>
  (parts: Parts<V>): Parts<V> => {
    if (child.kind === "fit") {
      return { ...parts, children: parts.children.with(i, child.node) };
    }
    const { middle, left, right } = child;
    return {
      entries: parts.entries.toSpliced(i, 0, middle),
      children: parts.children.toSpliced(i, 1, left, right),
    };
  };
