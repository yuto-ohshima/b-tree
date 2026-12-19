import type { ReadonlyBTreeNode } from "@oop/b-tree-node";
import { assert } from "../assert";

/**
 * ノードとその子孫が B-tree の条件を満たしているか確かめ、葉の深さを並べて返す
 *
 * @param minimumDegree 最小次数 t
 * @param lo 親が決めるキーの下限（ない場合は undefined）
 * @param hi 親が決めるキーの上限（ない場合は undefined）
 * @param depth node の深さ
 * @param isRoot node が根なら true（根はキーが下限を下回ってもよい）
 *
 * @throws {Error} 条件を満たしていないとき
 */
export const visit =
  (
    minimumDegree: number,
    lo: number | undefined,
    hi: number | undefined,
    depth: number,
    isRoot: boolean,
  ) =>
  <V>(node: ReadonlyBTreeNode<V>): ReadonlyArray<number> => {
    const t = minimumDegree;
    const n = node.keys.length;
    assert(n <= 2 * t - 1, "キーが上限より多い");
    assert(isRoot || n >= t - 1, "キーが下限より少ない");
    assert(node.values.length === n, "キーと値の数が合わない");

    node.keys.forEach((key, i) => {
      const prev = node.keys[i - 1];
      assert(prev === undefined || prev < key, "キーが昇順でない");
      assert(lo === undefined || key > lo, "キーが親の決める下限以下");
      assert(hi === undefined || key < hi, "キーが親の決める上限以上");
    });

    if (node.isLeaf) {
      return [depth];
    }

    assert(node.children.length === n + 1, "子の数が keys.length + 1 でない");
    return node.children.flatMap((child, i) =>
      visit(
        t,
        i === 0 ? lo : node.keys[i - 1],
        i === n ? hi : node.keys[i],
        depth + 1,
        false,
      )(child),
    );
  };
