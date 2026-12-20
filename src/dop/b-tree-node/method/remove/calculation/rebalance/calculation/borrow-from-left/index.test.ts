import {
  type BTreeNode,
  buildNode,
  emptyNode,
  type Parts,
} from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { borrowFromLeft } from ".";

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

describe("borrowFromLeft", () => {
  test("左の兄弟の末尾 2 を親に上げ、親の 3 を足りない子に下ろす", () => {
    // children[1] の [4] から 4 を消して空になった
    //        [3]                  [2]
    //    ┌────┴───┐      →     ┌──┴──┐
    // [1 | 2]    (空)         [1]   [3]
    const parent = parts([3], [node([1, 2]), node([4])]);
    expect(borrowFromLeft(1, parts([]))(parent)).toEqual(
      parts([2], [node([1]), node([3])]),
    );
  });

  test("子が内部ノードなら、左の兄弟の一番右の子も一緒に移す", () => {
    // children[1] は下で併合が起き、キーなしで子 [7] だけを持つ
    //              [6]                              [4]
    //        ┌──────┴──────┐                 ┌──────┴──────┐
    //     [2 | 4]        (キーなし)    →     [2]           [6]
    //    ┌───┼───┐         │              ┌──┴──┐       ┌──┴──┐
    //   [1] [3] [5]       [7]            [1]   [3]     [5]   [7]
    const short = parts([], [node([7])]);
    // 古い children[1] は読まれないので、空の葉で埋めておく
    const parent = parts(
      [6],
      [node([2, 4], [node([1]), node([3]), node([5])]), emptyNode<string>()],
    );
    expect(borrowFromLeft(1, short)(parent)).toEqual(
      parts(
        [4],
        [node([2], [node([1]), node([3])]), node([6], [node([5]), node([7])])],
      ),
    );
  });
});
