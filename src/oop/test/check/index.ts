import type { BTree } from "@oop/b-tree";
import { assert, visit } from "./_";

/**
 * B-tree の条件を満たしているか確かめ、満たしていなければ例外を投げる
 *
 * - キーの数が範囲内（根以外は t - 1 個以上、どのノードも 2t - 1 個以下）
 * - キーが昇順で、親のキーが決める範囲に収まっている
 * - 葉でなければ子が keys.length + 1 個ある
 * - すべての葉が同じ深さにある
 */
export const check = <V>(tree: BTree<V>): void => {
  const depths = visit(
    tree.minimumDegree,
    undefined,
    undefined,
    0,
    true,
  )(tree.root);
  assert(new Set(depths).size <= 1, "葉の深さがそろっていない");
};
