/**
 * 表示するために読むノード
 *
 * dop 版の BTreeNode も oop 版の ReadonlyBTreeNode も、この形を満たす。
 */
export type PrintableNode = {
  readonly keys: ReadonlyArray<unknown>;
  readonly children: ReadonlyArray<PrintableNode>;
};

/**
 * ノードとその子孫を、深さに応じて字下げした行の配列にする
 *
 * @param node 表示するノード
 * @param depth node の深さ。字下げの量になる
 *
 * @returns 1つのノードを1行にした配列
 */
export const formatTree = (
  node: PrintableNode,
  depth = 0,
): ReadonlyArray<string> => {
  return [
    `${"  ".repeat(depth)}[${node.keys.join(", ")}]`,
    ...node.children.flatMap((child) => formatTree(child, depth + 1)),
  ];
};
