import { borrowFromLeft } from "./borrow-from-left";
import { borrowFromRight } from "./borrow-from-right";
import { hasSpareKey } from "./has-spare-key";
import { mergeChildren } from "./merge-children";

/**
 * キーが足りなくなった子を、隣の兄弟から1つ回してもらうか、兄弟とつなげて直すための操作
 *
 * @example
 * // t = 2 なら下限は1個なので、2個以上あれば余分がある
 * Calculation.hasSpareKey(2)(葉 [1 | 2]); // => true
 */
export const Calculation = {
  borrowFromLeft,
  borrowFromRight,
  hasSpareKey,
  mergeChildren,
} as const;
