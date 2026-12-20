import type { BTreeNode } from "@dop/b-tree-node/data";
import type { RemovedNode } from "../removed-node";

/**
 * キーの数が下限（t - 1 個）以上を保った
 */
type BalancedNode<V> = {
  readonly kind: "BalancedNode";
  readonly node: BTreeNode<V>;
};

/**
 * キーの数が下限（t - 1 個）を下回った
 * 兄弟を知っている親が直す
 * B-tree の条件を満たさないので、BTreeNode にせず消した後の形のまま持つ
 */
type UnderflowedNode<V> = {
  readonly kind: "UnderflowedNode";
  readonly removed: RemovedNode<V>;
};

/**
 * key を消した後、キーが足りているか確かめたノード
 * 下限を保ったか、下限を下回ったかのどちらか
 */
type CheckedNode<V> = BalancedNode<V> | UnderflowedNode<V>;

export type { BalancedNode, CheckedNode, UnderflowedNode };
