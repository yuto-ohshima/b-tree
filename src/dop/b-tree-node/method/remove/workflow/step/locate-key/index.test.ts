import type {
  BTreeNode,
  InternalBTreeNode,
  LeafBTreeNode,
  Parts,
} from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { toNonEmpty } from "@util";
import { describe, expect, test } from "vitest";
import { locateKey } from ".";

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
 * キーの並びから、葉を作る
 */
const leaf = (keys: ReadonlyArray<Key>): LeafBTreeNode<string> => ({
  kind: "leaf",
  entries: parts(keys).entries,
});

/**
 * キーの並びと子から、内部ノードを作る
 * キーが0個なら、例外を投げる
 */
const internal = (
  keys: ReadonlyArray<Key>,
  children: ReadonlyArray<BTreeNode<string>>,
): InternalBTreeNode<string> => ({
  kind: "internal",
  entries: toNonEmpty(parts(keys).entries),
  children,
});

describe("locateKey", () => {
  describe("葉", () => {
    test("[1 | 2] の 1 は、葉の 0 番目にある", () => {
      const node = leaf([1, 2]);
      expect(locateKey(1)(node)).toEqual({
        kind: "KeyLocatedInLeaf",
        node,
        index: 0,
      });
    });

    test("[4] に 9 はなく、葉より下もないので見つからない", () => {
      const node = leaf([4]);
      expect(locateKey(9)(node)).toEqual({
        kind: "KeyNotFoundInLeaf",
        node,
      });
    });
  });

  describe("内部ノード", () => {
    //        [3]
    //    ┌────┴───┐
    // [1 | 2]    [4]
    const root = internal([3], [leaf([1, 2]), leaf([4])]);

    test("根の 3 は、内部ノードの 0 番目にある", () => {
      expect(locateKey(3)(root)).toEqual({
        kind: "KeyLocatedInInternal",
        node: root,
        index: 0,
      });
    });

    test("根に 4 はないので、4 があるとすれば下にある children[1] に任せる", () => {
      expect(locateKey(4)(root)).toEqual({
        kind: "KeyDelegatedToChild",
        node: root,
        key: 4,
        index: 1,
      });
    });
  });
});
