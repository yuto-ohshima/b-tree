import type { PrintableNode } from "@cli/format-tree";
import { elementAt } from "@util";
import { connector } from "../connector";
import { joinBlocks } from "../join-blocks";
import { label } from "../label";

/**
 * 部分木を描いた長方形のかたまり
 */
export type Block = {
  /**
   * 描いた行。どの行も width 文字にそろえてある
   */
  readonly lines: ReadonlyArray<string>;
  /**
   * かたまりの幅
   */
  readonly width: number;
  /**
   * 根のノードの真ん中の位置。親から線をつなぐ先になる
   */
  readonly anchor: number;
};

/**
 * ノードとその子孫を、根を上にしたかたまりとして描く
 *
 * 子のかたまりを横に並べ、その上に罫線、さらにその上に親を置く。
 */
export const renderBlock = (node: PrintableNode): Block => {
  const text = label(node);

  /**
   * 葉なので、ノードだけを描く
   */
  if (node.children.length === 0) {
    return {
      lines: [text],
      width: text.length,
      anchor: Math.floor(text.length / 2),
    };
  }

  const joined = joinBlocks(node.children.map(renderBlock));
  const n = joined.anchors.length;
  /**
   * 子が奇数個なら真ん中の子の真上、偶数個なら真ん中の2つの子の間に親を置く
   */
  const center = Math.floor(
    (elementAt(Math.floor((n - 1) / 2))(joined.anchors) +
      elementAt(Math.floor(n / 2))(joined.anchors)) /
      2,
  );

  /**
   * 親が子より左にはみ出すなら、全体を右にずらす
   */
  const textStart = center - Math.floor(text.length / 2);
  const shift = Math.max(0, -textStart);
  const width = Math.max(joined.width + shift, textStart + shift + text.length);
  const place = (line: string, offset: number): string =>
    `${" ".repeat(offset)}${line}`.padEnd(width);

  return {
    lines: [
      place(text, textStart + shift),
      place(connector(joined.anchors, center), shift),
      ...joined.lines.map((line) => place(line, shift)),
    ],
    width,
    anchor: center + shift,
  };
};
