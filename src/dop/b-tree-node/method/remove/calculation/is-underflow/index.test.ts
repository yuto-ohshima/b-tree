import type { Parts } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { isUnderflow } from ".";

/**
 * キーの並びから、組み立て途中の葉を作る
 * 値はキーから決まる文字列にする
 */
const parts = (keys: ReadonlyArray<Key>): Parts<string> => ({
  entries: keys.map((key) => ({ key, value: `v${key}` })),
  children: [],
});

describe("isUnderflow", () => {
  describe("t = 2 なら、キーは1個以上ほしい", () => {
    test("キーが0個なら、下限を下回る", () => {
      expect(isUnderflow(2)(parts([]))).toBe(true);
    });

    test("キーが1個なら、下限を保つ", () => {
      expect(isUnderflow(2)(parts([1]))).toBe(false);
    });
  });

  describe("t = 3 なら、キーは2個以上ほしい", () => {
    test("キーが1個なら、下限を下回る", () => {
      expect(isUnderflow(3)(parts([1]))).toBe(true);
    });

    test("キーが2個なら、下限を保つ", () => {
      expect(isUnderflow(3)(parts([1, 2]))).toBe(false);
    });
  });
});
