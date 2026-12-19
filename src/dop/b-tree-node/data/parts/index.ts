import type { BTreeNode, Entry } from "../node";

/**
 * 計算途中のノード
 * B-tree の条件を満たさなくてもよい
 *
 * 挿入や削除の途中では、キーが上限を超えたり、内部ノードのキーが0個になったりする
 * そうした途中の状態をこの形で持ち、buildNode で BTreeNode にする（toParts で戻せる）
 */
type Parts<V> = {
  readonly entries: ReadonlyArray<Entry<V>>;
  /**
   * 子ノード
   * 葉なら空
   */
  readonly children: ReadonlyArray<BTreeNode<V>>;
};

export type { Parts };
