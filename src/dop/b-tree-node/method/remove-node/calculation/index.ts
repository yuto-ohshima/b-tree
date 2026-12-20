import { isUnderflow } from "./is-underflow";
import { rebalance } from "./rebalance";
import { rightmostLeaf } from "./rightmost-leaf";

/**
 * removeNode で、キーが足りなくなったかを確かめたり、足りなくなった子を直したり、先行キーのある葉を探したりするための操作
 *
 * @example
 * // t = 2 なら下限は1個なので、空の葉は下回っている
 * Calculation.isUnderflow(2)({ entries: [], children: [] }); // => true
 */
export const Calculation = {
  isUnderflow,
  rebalance,
  rightmostLeaf,
} as const;
