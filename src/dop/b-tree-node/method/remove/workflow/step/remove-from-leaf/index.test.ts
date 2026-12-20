import type { LeafBTreeNode, Parts } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { removeFromLeaf } from ".";

/**
 * キーの並びから、組み立て途中の葉を作る
 * 値はキーから決まる文字列にする
 */
const parts = (keys: ReadonlyArray<Key>): Parts<string> => ({
  entries: keys.map((key) => ({ key, value: `v${key}` })),
  children: [],
});

/**
 * キーの並びから、葉を作る
 */
const leaf = (keys: ReadonlyArray<Key>): LeafBTreeNode<string> => ({
  kind: "leaf",
  entries: parts(keys).entries,
});

describe("removeFromLeaf", () => {
  test("[1 | 2] の 0 番目を消すと [2] になる", () => {
    expect(
      removeFromLeaf({
        kind: "KeyLocatedInLeaf",
        node: leaf([1, 2]),
        index: 0,
      }),
    ).toEqual({ kind: "RemovedFromLeaf", parts: parts([2]) });
  });

  test("[1 | 2] の 1 番目を消すと [1] になる", () => {
    expect(
      removeFromLeaf({
        kind: "KeyLocatedInLeaf",
        node: leaf([1, 2]),
        index: 1,
      }),
    ).toEqual({ kind: "RemovedFromLeaf", parts: parts([1]) });
  });

  test("[1] の 0 番目を消すと空になる", () => {
    expect(
      removeFromLeaf({ kind: "KeyLocatedInLeaf", node: leaf([1]), index: 0 }),
    ).toEqual({ kind: "RemovedFromLeaf", parts: parts([]) });
  });

  test("葉に key がなかった状態を渡すと、例外を投げる", () => {
    expect(() =>
      removeFromLeaf({ kind: "KeyNotFoundInLeaf", node: leaf([1]) }),
    ).toThrow();
  });
});
