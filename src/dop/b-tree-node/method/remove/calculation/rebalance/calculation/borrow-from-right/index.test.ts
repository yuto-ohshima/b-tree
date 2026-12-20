import {
  type BTreeNode,
  buildNode,
  emptyNode,
  type Parts,
} from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { borrowFromRight } from ".";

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

describe("borrowFromRight", () => {
  test("右の兄弟の先頭 3 を親に上げ、親の 2 を足りない子に下ろす", () => {
    // children[0] の [1] から 1 を消して空になった
    //      [2]                     [3]
    //   ┌───┴────┐     →        ┌──┴──┐
    // (空)    [3 | 4]          [2]   [4]
    const parent = parts([2], [node([1]), node([3, 4])]);
    expect(borrowFromRight(0, parts([]))(parent)).toEqual(
      parts([3], [node([2]), node([4])]),
    );
  });

  test("子が内部ノードなら、右の兄弟の一番左の子も一緒に移す", () => {
    // children[0] は下で併合が起き、キーなしで子 [1] だけを持つ
    //            [2]                                [4]
    //      ┌──────┴──────┐                   ┌──────┴──────┐
    // (キーなし)       [4 | 6]       →       [2]           [6]
    //      │         ┌───┼───┐              ┌──┴──┐       ┌──┴──┐
    //     [1]       [3] [5] [7]            [1]   [3]     [5]   [7]
    const short = parts([], [node([1])]);
    // 古い children[0] は読まれないので、空の葉で埋めておく
    const parent = parts(
      [2],
      [emptyNode<string>(), node([4, 6], [node([3]), node([5]), node([7])])],
    );
    expect(borrowFromRight(0, short)(parent)).toEqual(
      parts(
        [4],
        [node([2], [node([1]), node([3])]), node([6], [node([5]), node([7])])],
      ),
    );
  });
});
