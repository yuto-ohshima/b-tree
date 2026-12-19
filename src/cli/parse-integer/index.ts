/**
 * 文字列を整数として読む
 *
 * @param label エラーメッセージに出す、読んでいる値の名前（例: キー）
 * @param raw 読む文字列
 * 指定されなかったときは undefined
 *
 * @returns 読んだ整数
 *
 * @throws {Error} 整数として読めないとき
 */
export const parseInteger =
  (label: string) =>
  (raw: string | undefined): number => {
    const value = Number(raw);
    if (raw === undefined || raw.trim() === "" || !Number.isInteger(value)) {
      throw new Error(`${label}は整数で指定してください: ${raw ?? "（なし）"}`);
    }
    return value;
  };
