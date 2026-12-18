import type { BTreeNode, BTreeNodeKey, BTreeRoot } from "@dop-with-ddd/domain";

/**
 * B-tree の条件を満たしているか確かめ、満たしていなければ例外を投げる
 *
 * - キーの数が範囲内（根以外は t - 1 個以上、どのノードも 2t - 1 個以下）
 * - キーが昇順で、親のキーが決める範囲に収まっている
 * - 葉でなければ子が keys.length + 1 個ある
 * - すべての葉が同じ深さにある
 */
export const check = <V>(tree: BTreeRoot<V>): void => {
  const t = tree.minimumDegree;
  const depths = new Set<number>();
  const assert = (ok: boolean, message: string): void => {
    if (!ok) throw new Error(message);
  };

  const visit = (
    node: BTreeNode<V>,
    lo: BTreeNodeKey | undefined,
    hi: BTreeNodeKey | undefined,
    depth: number,
    isRoot: boolean,
  ): void => {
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

    if (node.leaf) {
      assert(node.children.length === 0, "葉なのに子がある");
      depths.add(depth);
      return;
    }

    assert(node.children.length === n + 1, "子の数が keys.length + 1 でない");
    node.children.forEach((child, i) => {
      visit(
        child,
        i === 0 ? lo : node.keys[i - 1],
        i === n ? hi : node.keys[i],
        depth + 1,
        false,
      );
    });
  };

  visit(tree.root, undefined, undefined, 0, true);
  assert(depths.size <= 1, "葉の深さがそろっていない");
};
