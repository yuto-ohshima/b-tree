/**
 * removeNode が失敗した理由
 */
type RemoveNodeError = BrokenTree;

/**
 * 削除の途中で、木が B-tree の条件を満たしていないことが分かった
 * 正しく作った木では起きない
 */
type BrokenTree = {
  readonly kind: "broken-tree";
  /**
   * 何が壊れていたか
   */
  readonly message: string;
};

export type { BrokenTree, RemoveNodeError };
