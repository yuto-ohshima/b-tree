import { type BTreeNode, buildNode, type Parts } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { rightmostLeaf } from ".";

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

describe("rightmostLeaf", () => {
  test("葉なら、その葉自身を返す", () => {
    const leaf = node([1, 2]);
    expect(rightmostLeaf(leaf)).toBe(leaf);
  });

  test("内部ノードなら、一番右の子の葉を返す", () => {
    //        [3]
    //    ┌────┴────┐
    // [1 | 2]   [4 | 5]
    const root = node([3], [node([1, 2]), node([4, 5])]);
    expect(rightmostLeaf(root)).toEqual(node([4, 5]));
  });

  test("深い木でも、一番右の子をたどって葉まで下りる", () => {
    //              [4]
    //        ┌──────┴──────┐
    //       [2]          [6 | 8]
    //    ┌──┴──┐      ┌────┼────┐
    //   [1]   [3]    [5]  [7]  [9]
    const root = node(
      [4],
      [
        node([2], [node([1]), node([3])]),
        node([6, 8], [node([5]), node([7]), node([9])]),
      ],
    );
    expect(rightmostLeaf(root)).toEqual(node([9]));
  });
});
