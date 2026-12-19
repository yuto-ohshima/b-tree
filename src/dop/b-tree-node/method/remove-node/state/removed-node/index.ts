import type { Parts } from "@dop/b-tree-node/data";

/**
 * key を消した後の、まだ足りているか確かめていないノード
 * キーが下限を下回っていたり、内部ノードのキーが0個になっていたりしてもよい
 */
type RemovedNode<V> = Parts<V>;

export type { RemovedNode };
