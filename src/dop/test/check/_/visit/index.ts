import type { BTreeNode, Key } from "@dop";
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
    lo: Key | undefined,
    hi: Key | undefined,
    depth: number,
    isRoot: boolean,
  ) =>
  <V>(node: BTreeNode<V>): ReadonlyArray<number> => {
    const t = minimumDegree;
    const keys = node.entries.map((entry) => entry.key);
    const n = keys.length;
    assert(n <= 2 * t - 1, "キーが上限より多い");
    assert(isRoot || n >= t - 1, "キーが下限より少ない");

    keys.forEach((key, i) => {
      const prev = keys[i - 1];
      assert(prev === undefined || prev < key, "キーが昇順でない");
      assert(lo === undefined || key > lo, "キーが親の決める下限以下");
      assert(hi === undefined || key < hi, "キーが親の決める上限以上");
    });

    // 「キーと値の数が合わない」「葉なのに子がある」は型で作れないので、確かめなくてよい
    if (node.kind === "leaf") {
      return [depth];
    }

    assert(node.children.length === n + 1, "子の数が キーの数 + 1 でない");
    return node.children.flatMap((child, i) =>
      visit(
        t,
        i === 0 ? lo : keys[i - 1],
        i === n ? hi : keys[i],
        depth + 1,
        false,
      )(child),
    );
  };
