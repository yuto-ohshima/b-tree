import { renderBlock } from "./_";

/**
 * 表示するために読むノード
 *
 * dop 版の BTreeNode も oop 版の ReadonlyBTreeNode も、この形を満たす
 */
type PrintableNode = {
  readonly keys: ReadonlyArray<unknown>;
  readonly children: ReadonlyArray<PrintableNode>;
};

/**
 * 木を、根を上・子を下にして描いた行の配列にする
 *
 * 親の真ん中と子の真ん中を罫線でつなぐ
 *
 * ```
 *          [3 | 6]
 *    ┌────────┼──────┐
 * [1 | 2]  [4 | 5]  [7]
 * ```
 *
 * @param node 根のノード
 *
 * @returns 1行ずつの文字列の配列（行末の空白は取り除く）
 */
export const formatTree = (node: PrintableNode): ReadonlyArray<string> => {
  return renderBlock(node).lines.map((line) => line.trimEnd());
};

export type { PrintableNode };
