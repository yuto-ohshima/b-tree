import type { Parts } from "@dop/b-tree-node/data";
import type { CheckedNode } from "../checked-node";

/**
 * 子（children[index]）の下から key を消し、子が足りているか確かめた
 * まだ親には取り込んでいない
 */
type ChildRemoved<V> = {
  readonly kind: "ChildRemoved";
  /**
   * 子の結果を取り込む親
   */
  readonly parent: Parts<V>;
  /**
   * 子の位置
   */
  readonly index: number;
  /**
   * 子から消して確かめた結果
   */
  readonly child: CheckedNode<V>;
};

export type { ChildRemoved };
