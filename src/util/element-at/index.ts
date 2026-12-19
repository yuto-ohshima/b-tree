/**
 * list の index 番目の要素を返す
 *
 * 必ず要素があるはずの位置を読むときに使う
 * 範囲の外を読もうとしたら例外を投げる
 * 要素そのものが undefined でも例外にはならない（範囲だけで判定する）
 *
 * @param index 読む位置
 * @param list 配列
 *
 * @returns index 番目の要素
 *
 * @throws {Error} index が 0 未満か、list.length 以上のとき
 */
export const elementAt =
  (index: number) =>
  <T>(list: ReadonlyArray<T>): T => {
    /**
     * 範囲の外なので、読める要素がない
     */
    if (index < 0 || index >= list.length) {
      throw new Error(
        `${index} 番目の要素がありません（要素は ${list.length} 個）`,
      );
    }

    /**
     * 範囲内なので、undefined になるのは要素そのものが undefined のときだけ
     */
    return list[index] as T;
  };
