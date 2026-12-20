import {
  type BTreeNode,
  buildNode,
  emptyNode,
  type Parts,
} from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { remove } from ".";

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

describe("remove", () => {
  describe("葉から消す", () => {
    test("[1 | 2] から 1 を消すと [2] になり、下限を保つ", () => {
      const removed = remove(2, 1)(node([1, 2]));
      expect(removed.parts).toEqual(parts([2]));
      expect(removed.isUnderflow).toBe(false);
    });

    test("[1] から 1 を消すと空になり、下限を下回る", () => {
      const removed = remove(2, 1)(node([1]));
      expect(removed.parts).toEqual(parts([]));
      expect(removed.isUnderflow).toBe(true);
    });
  });

  describe("葉に key がない", () => {
    test("[1 | 2] から 9 を消そうとしても変わらず、下限を保つ", () => {
      const removed = remove(2, 9)(node([1, 2]));
      expect(removed.parts).toEqual(parts([1, 2]));
      expect(removed.isUnderflow).toBe(false);
    });

    test("空の葉から 1 を消そうとしても変わらず、下限を下回ったままになる", () => {
      const removed = remove(2, 1)(emptyNode<string>());
      expect(removed.parts).toEqual(parts([]));
      expect(removed.isUnderflow).toBe(true);
    });

    test("子をたどって葉まで探しても見つからなければ、木は変わらない", () => {
      //        [3]
      //    ┌────┴───┐
      // [1 | 2]    [4]
      const removed = remove(2, 9)(node([3], [node([1, 2]), node([4])]));
      expect(removed.parts).toEqual(parts([3], [node([1, 2]), node([4])]));
      expect(removed.isUnderflow).toBe(false);
    });
  });

  describe("内部ノードから消す", () => {
    test("内部ノードの 3 を消すと、直前のキー 2 に置き換わる", () => {
      //        [3]                 [2]
      //    ┌────┴───┐     →     ┌──┴──┐
      // [1 | 2]    [4]         [1]   [4]
      const removed = remove(2, 3)(node([3], [node([1, 2]), node([4])]));
      expect(removed.parts).toEqual(parts([2], [node([1]), node([4])]));
      expect(removed.isUnderflow).toBe(false);
    });
  });

  describe("子が下限を下回ったら直す", () => {
    test("左の兄弟に余裕があれば、左の兄弟から借りる", () => {
      //        [3]                 [2]
      //    ┌────┴───┐     →     ┌──┴──┐
      // [1 | 2]    [4]         [1]   [3]
      const removed = remove(2, 4)(node([3], [node([1, 2]), node([4])]));
      expect(removed.parts).toEqual(parts([2], [node([1]), node([3])]));
      expect(removed.isUnderflow).toBe(false);
    });

    test("右の兄弟に余裕があれば、右の兄弟から借りる", () => {
      //      [2]                [3]
      //   ┌───┴────┐     →    ┌──┴──┐
      //  [1]    [3 | 4]      [2]   [4]
      const removed = remove(2, 1)(node([2], [node([1]), node([3, 4])]));
      expect(removed.parts).toEqual(parts([3], [node([2]), node([4])]));
      expect(removed.isUnderflow).toBe(false);
    });

    test("どちらの兄弟にも余裕がなければ、兄弟と併合する", () => {
      //       [3 | 5]                 [5]
      //   ┌─────┼─────┐     →     ┌────┴───┐
      //  [1]   [4]   [6]        [1 | 3]   [6]
      const removed = remove(
        2,
        4,
      )(node([3, 5], [node([1]), node([4]), node([6])]));
      expect(removed.parts).toEqual(parts([5], [node([1, 3]), node([6])]));
      expect(removed.isUnderflow).toBe(false);
    });

    test("併合で自分のキーがなくなると、子が1つだけ残り、下限を下回る", () => {
      //      [3]
      //    ┌──┴──┐     →    キーなし、子は [1 | 3] だけ
      //   [1]   [4]
      const removed = remove(2, 4)(node([3], [node([1]), node([4])]));
      expect(removed.parts).toEqual(parts([], [node([1, 3])]));
      expect(removed.isUnderflow).toBe(true);
    });
  });
});
