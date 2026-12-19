/**
 * 1行の入力を分けた結果
 */
type Command = {
  /**
   * 先頭の語
   * 空の行なら空文字
   */
  readonly command: string;
  /**
   * 2語目以降
   */
  readonly args: ReadonlyArray<string>;
};

/**
 * 1行の入力を、空白でコマンドと引数に分ける
 */
export const splitCommand = (line: string): Command => {
  const [command = "", ...args] = line.trim().split(/\s+/);
  return { command, args };
};

export type { Command };
