import type {
  BTreeNode,
  InternalBTreeNode,
  LeafBTreeNode,
  Parts,
} from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { toNonEmpty } from "@util";
import { describe, expect, test } from "vitest";
import { findPredecessor } from ".";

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

describe("findPredecessor", () => {
  test("根の 3 の直前の組は、左の子 [1 | 2] の末尾の 2", () => {
    //        [3]
    //    ┌────┴───┐
    // [1 | 2]    [4]
    const root = internal([3], [leaf([1, 2]), leaf([4])]);
    expect(
      findPredecessor({ kind: "KeyLocatedInInternal", node: root, index: 0 }),
    ).toEqual({
      kind: "PredecessorFound",
      node: root,
      index: 0,
      predecessor: { key: 2, value: "v2" },
    });
  });

  test("根の 5 の直前の組は、children[1] の [4] の 4", () => {
    //       [3 | 5]
    //   ┌──────┼──────┐
    //  [1]    [4]    [6]
    const root = internal([3, 5], [leaf([1]), leaf([4]), leaf([6])]);
    expect(
      findPredecessor({ kind: "KeyLocatedInInternal", node: root, index: 1 }),
    ).toEqual({
      kind: "PredecessorFound",
      node: root,
      index: 1,
      predecessor: { key: 4, value: "v4" },
    });
  });

  test("根の 6 の左の子が内部ノードなら、一番右の葉 [3 | 4] まで下りて 4 を取る", () => {
    //              [6]
    //        ┌──────┴──────┐
    //       [2]           [8]
    //    ┌──┴───┐      ┌──┴──┐
    //   [1]  [3 | 4]  [7]   [9]
    const root = internal(
      [6],
      [
        internal([2], [leaf([1]), leaf([3, 4])]),
        internal([8], [leaf([7]), leaf([9])]),
      ],
    );
    expect(
      findPredecessor({ kind: "KeyLocatedInInternal", node: root, index: 0 }),
    ).toEqual({
      kind: "PredecessorFound",
      node: root,
      index: 0,
      predecessor: { key: 4, value: "v4" },
    });
  });

  test("内部ノードに key がなかった状態を渡すと、例外を投げる", () => {
    const root = internal([3], [leaf([1, 2]), leaf([4])]);
    expect(() =>
      findPredecessor({
        kind: "KeyDelegatedToChild",
        node: root,
        key: 4,
        index: 1,
      }),
    ).toThrow();
  });
});
