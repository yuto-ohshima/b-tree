import type { Block } from "../render-block";

/**
 * かたまりどうしの間の空白の幅
 */
const GAP = 2;

/**
 * 横に並べたかたまり
 */
type JoinedBlocks = {
  /**
   * 並べた行
   */
  readonly lines: ReadonlyArray<string>;
  /**
   * 並べた全体の幅
   */
  readonly width: number;
  /**
   * それぞれのかたまりの根の真ん中の位置（並べた全体の中での位置）
   */
  readonly anchors: ReadonlyArray<number>;
};

/**
 * かたまりを左から順に、GAP 文字ずつ空けて横に並べる
 *
 * 高さが違うときは、低いかたまりの下を空白で埋める
 */
export const joinBlocks = (blocks: ReadonlyArray<Block>): JoinedBlocks => {
  const height = Math.max(...blocks.map((block) => block.lines.length));
  const offsets = blocks.map((_, i) =>
    blocks.slice(0, i).reduce((sum, block) => sum + block.width + GAP, 0),
  );

  return {
    lines: Array.from({ length: height }, (_, row) =>
      blocks
        .map((block) => block.lines[row] ?? " ".repeat(block.width))
        .join(" ".repeat(GAP)),
    ),
    width:
      blocks.reduce((sum, block) => sum + block.width, 0) +
      GAP * (blocks.length - 1),
    anchors: blocks.map((block, i) => (offsets[i] ?? 0) + block.anchor),
  };
};

export type { JoinedBlocks };
