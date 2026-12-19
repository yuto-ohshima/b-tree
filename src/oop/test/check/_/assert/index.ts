/**
 * ok が false なら、message を持つ例外を投げる
 *
 * @throws {Error} ok が false のとき
 */
export const assert = (ok: boolean, message: string): void => {
  if (!ok) {
    throw new Error(message);
  }
};
