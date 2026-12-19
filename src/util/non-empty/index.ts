/**
 * 要素を1つ以上持つ配列
 */
type NonEmptyArray<T> = readonly [T, ...T[]];

/**
 * 配列を、要素を1つ以上持つ配列として返す
 *
 * @throws {Error} 配列が空のとき
 */
export const toNonEmpty = <T>(list: ReadonlyArray<T>): NonEmptyArray<T> => {
  const [first, ...rest] = list;
  if (list.length === 0) {
    throw new Error("空の配列は、要素を1つ以上持つ配列にできません");
  }
  return [first as T, ...rest];
};

export type { NonEmptyArray };
