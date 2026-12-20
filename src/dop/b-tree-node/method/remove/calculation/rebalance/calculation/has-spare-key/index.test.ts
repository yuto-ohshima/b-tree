import { type BTreeNode, buildNode, type Parts } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { hasSpareKey } from ".";

/**
 * キーの並びと子から、組み立て途中のノードを作る
 * 値はキーから決まる文字列にする
 */
const parts = (
  keys: ReadonlyArray<Key>,
  children: ReadonlyArray<BTreeNode<string>> = [],
): Parts<string> => ({
  entries: keys.map((key) => ({ key, value: `v${key}` })),
  children,
});

/**
 * キーの並びと子から、ノードを作る
 * 子がなければ葉、子があれば内部ノードになる
 */
const node = (
  keys: ReadonlyArray<Key>,
  children: ReadonlyArray<BTreeNode<string>> = [],
): BTreeNode<string> => buildNode(parts(keys, children));

describe("hasSpareKey", () => {
  describe("t = 2 なら、2個以上あれば余分がある", () => {
    test("[1 | 2] は1個減っても下限を保つので、余分がある", () => {
      expect(hasSpareKey(2)(node([1, 2]))).toBe(true);
    });

    test("[1] は1個減ると下限を下回るので、余分がない", () => {
      expect(hasSpareKey(2)(node([1]))).toBe(false);
    });
  });

  describe("t = 3 なら、3個以上あれば余分がある", () => {
    test("[1 | 2 | 3] は1個減っても下限を保つので、余分がある", () => {
      expect(hasSpareKey(3)(node([1, 2, 3]))).toBe(true);
    });

    test("[1 | 2] は1個減ると下限を下回るので、余分がない", () => {
      expect(hasSpareKey(3)(node([1, 2]))).toBe(false);
    });
  });
});
