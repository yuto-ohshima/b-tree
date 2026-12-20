import { absorbChild } from "./absorb-child";
import { checkUnderflow } from "./check-underflow";
import { findPredecessor } from "./find-predecessor";
import { locateKey } from "./locate-key";
import { removeFromChild } from "./remove-from-child";
import { removeFromLeaf } from "./remove-from-leaf";

/**
 * removeNode の段階
 *
 * @example
 * Step.locateKey(3)(根);
 * // => { kind: "KeyLocatedInInternal", node: 根, index: 0 }
 */
export const Step = {
  locateKey,
  removeFromLeaf,
  findPredecessor,
  removeFromChild,
  absorbChild,
  checkUnderflow,
} as const;
