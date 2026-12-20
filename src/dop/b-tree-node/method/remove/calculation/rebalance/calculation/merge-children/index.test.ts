import { type BTreeNode, buildNode, type Parts } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { mergeChildren } from ".";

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

describe("mergeChildren", () => {
  test("足りない右の子を、左の兄弟と親の 3 を挟んで1つにする", () => {
    // children[1] の [4] から 4 を消して空になった
    //      [3]
    //    ┌──┴──┐     →    キーなし、子は [1 | 3] だけ
    //   [1]   (空)
    const parent = parts([3], [node([1]), node([4])]);
    expect(mergeChildren(0, { right: parts([]) })(parent)).toEqual(
      parts([], [node([1, 3])]),
    );
  });

  test("足りない左の子を、右の兄弟と親の 2 を挟んで1つにする", () => {
    // children[0] の [1] から 1 を消して空になった
    //       [2 | 5]                 [5]
    //   ┌─────┼─────┐     →     ┌────┴───┐
    // (空)   [3]   [6]        [2 | 3]   [6]
    const parent = parts([2, 5], [node([1]), node([3]), node([6])]);
    expect(mergeChildren(0, { left: parts([]) })(parent)).toEqual(
      parts([5], [node([2, 3]), node([6])]),
    );
  });

  test("override がなければ、parts.children の子をそのまま併合する", () => {
    //       [2 | 4]                 [4]
    //   ┌─────┼─────┐     →     ┌────┴────┐
    //  [1]   [3]   [5]       [1 | 2 | 3]  [5]
    const parent = parts([2, 4], [node([1]), node([3]), node([5])]);
    expect(mergeChildren(0, {})(parent)).toEqual(
      parts([4], [node([1, 2, 3]), node([5])]),
    );
  });

  test("子が内部ノードなら、両方の子の子をつなげる", () => {
    // children[1] は下で併合が起き、キーなしで子 [5] だけを持つ
    //            [4]
    //      ┌──────┴──────┐                    キーなし、子は
    //     [2]        (キーなし)      →           [2 | 4]
    //   ┌──┴──┐          │                    ┌────┼────┐
    //  [1]   [3]        [5]                  [1]  [3]  [5]
    const left = node([2], [node([1]), node([3])]);
    const parent = parts([4], [left, node([5])]);
    expect(mergeChildren(0, { right: parts([], [node([5])]) })(parent)).toEqual(
      parts([], [node([2, 4], [node([1]), node([3]), node([5])])]),
    );
  });
});
