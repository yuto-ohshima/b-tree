import { type BTreeNode, buildNode, type Parts } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { rebalance } from ".";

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

describe("rebalance", () => {
  describe("兄弟から借りる", () => {
    test("左の兄弟に余裕があれば、左の兄弟から借りる", () => {
      // children[1] の [4] から 4 を消して空になった
      //        [3]                  [2]
      //    ┌────┴───┐      →     ┌──┴──┐
      // [1 | 2]    (空)         [1]   [3]
      const parent = parts([3], [node([1, 2]), node([4])]);
      expect(rebalance(2, 1, parts([]))(parent)).toEqual(
        parts([2], [node([1]), node([3])]),
      );
    });

    test("右の兄弟に余裕があれば、右の兄弟から借りる", () => {
      // children[0] の [1] から 1 を消して空になった
      //      [2]                     [3]
      //   ┌───┴────┐     →        ┌──┴──┐
      // (空)    [3 | 4]          [2]   [4]
      const parent = parts([2], [node([1]), node([3, 4])]);
      expect(rebalance(2, 0, parts([]))(parent)).toEqual(
        parts([3], [node([2]), node([4])]),
      );
    });

    test("両方の兄弟に余裕があれば、左の兄弟から借りる", () => {
      // children[1] の [4] から 4 を消して空になった
      //          [3 | 6]                         [2 | 6]
      //    ┌────────┼────────┐       →       ┌─────┼──────┐
      // [1 | 2]    (空)    [7 | 8]          [1]   [3]   [7 | 8]
      const parent = parts([3, 6], [node([1, 2]), node([4]), node([7, 8])]);
      expect(rebalance(2, 1, parts([]))(parent)).toEqual(
        parts([2, 6], [node([1]), node([3]), node([7, 8])]),
      );
    });
  });

  describe("どちらの兄弟にも余裕がなければ、併合する", () => {
    test("左の兄弟があれば、左の兄弟と併合する", () => {
      // children[1] の [4] から 4 を消して空になった
      //       [3 | 5]                 [5]
      //   ┌─────┼─────┐     →     ┌────┴───┐
      //  [1]   (空)  [6]        [1 | 3]   [6]
      const parent = parts([3, 5], [node([1]), node([4]), node([6])]);
      expect(rebalance(2, 1, parts([]))(parent)).toEqual(
        parts([5], [node([1, 3]), node([6])]),
      );
    });

    test("一番左の子なら、右の兄弟と併合する", () => {
      // children[0] の [1] から 1 を消して空になった
      //       [2 | 5]                 [5]
      //   ┌─────┼─────┐     →     ┌────┴───┐
      // (空)   [3]   [6]        [2 | 3]   [6]
      const parent = parts([2, 5], [node([1]), node([3]), node([6])]);
      expect(rebalance(2, 0, parts([]))(parent)).toEqual(
        parts([5], [node([2, 3]), node([6])]),
      );
    });

    test("親のキーが1個なら、併合で親のキーは0個になり、子が1つだけ残る", () => {
      // children[1] の [4] から 4 を消して空になった
      //      [3]
      //    ┌──┴──┐     →    キーなし、子は [1 | 3] だけ
      //   [1]   (空)
      const parent = parts([3], [node([1]), node([4])]);
      expect(rebalance(2, 1, parts([]))(parent)).toEqual(
        parts([], [node([1, 3])]),
      );
    });
  });
});
