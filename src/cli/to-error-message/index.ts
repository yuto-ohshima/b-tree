/**
 * 投げられた値を、画面に出すメッセージにする
 *
 * @param error catch で受け取った値
 *
 * @returns Error ならそのメッセージ、それ以外は文字列にしたもの
 */
export const toErrorMessage = (error: unknown): string => {
  return error instanceof Error ? error.message : String(error);
};
