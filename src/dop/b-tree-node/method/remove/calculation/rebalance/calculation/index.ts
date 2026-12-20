import { borrowFromLeft } from "./borrow-from-left";
import { borrowFromRight } from "./borrow-from-right";
import { hasSpareKey } from "./has-spare-key";
import { mergeChildren } from "./merge-children";

export const Calculation = {
  borrowFromLeft,
  borrowFromRight,
  hasSpareKey,
  mergeChildren,
} as const;
