/**
 * B-tree の最小次数 t
 *
 * 根以外のノードは、キーを t - 1 個以上 2t - 1 個以下持つ。
 */
type BTreeRootMinimumDegree = number & { __brand: "BTreeRootMinimumDegree" };

export * as BTreeRootMinimumDegreeMethod from "./method";
export type { BTreeRootMinimumDegree };
