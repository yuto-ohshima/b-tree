import type {
  BTreeNode,
  InternalBTreeNode,
  LeafBTreeNode,
  Parts,
} from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { toNonEmpty } from "@util";
import { describe, expect, test } from "vitest";
import { absorbChild } from ".";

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

describe("absorbChild", () => {
  test("子が下限を保っていれば、子を入れ替えるだけ", () => {
    // 3 を直前の組 2 に置き換え、左の子 [1 | 2] から 2 を消した
    //        [2]                 [2]
    //    ┌────┴───┐     →     ┌──┴──┐
    // [1 | 2]    [4]         [1]   [4]
    expect(
      absorbChild(2)({
        kind: "ChildRemoved",
        parent: parts([2], [leaf([1, 2]), leaf([4])]),
        index: 0,
        child: { kind: "RemovedNode", parts: parts([1]), isUnderflow: false },
      }),
    ).toEqual({
      kind: "ChildAbsorbed",
      parts: parts([2], [leaf([1]), leaf([4])]),
    });
  });

  test("子が下限を下回り、左の兄弟に余裕があれば、左の兄弟から借りる", () => {
    // 子 [4] の 4 を消して空になった
    //        [3]                 [2]
    //    ┌────┴───┐     →     ┌──┴──┐
    // [1 | 2]   (空)         [1]   [3]
    expect(
      absorbChild(2)({
        kind: "ChildRemoved",
        parent: parts([3], [leaf([1, 2]), leaf([4])]),
        index: 1,
        child: { kind: "RemovedNode", parts: parts([]), isUnderflow: true },
      }),
    ).toEqual({
      kind: "ChildAbsorbed",
      parts: parts([2], [leaf([1]), leaf([3])]),
    });
  });

  test("子が下限を下回り、兄弟に余裕がなければ、兄弟と併合する", () => {
    // 子 [4] の 4 を消して空になった
    //       [3 | 5]                 [5]
    //   ┌─────┼─────┐     →     ┌────┴───┐
    //  [1]   (空)  [6]        [1 | 3]   [6]
    expect(
      absorbChild(2)({
        kind: "ChildRemoved",
        parent: parts([3, 5], [leaf([1]), leaf([4]), leaf([6])]),
        index: 1,
        child: { kind: "RemovedNode", parts: parts([]), isUnderflow: true },
      }),
    ).toEqual({
      kind: "ChildAbsorbed",
      parts: parts([5], [leaf([1, 3]), leaf([6])]),
    });
  });

  test("下限を保った子のキーと子の数が合わなければ、例外を投げる", () => {
    // 子はキー 5 が1個なのに、子が1つしかない
    expect(() =>
      absorbChild(2)({
        kind: "ChildRemoved",
        parent: parts([3], [leaf([1]), leaf([4])]),
        index: 1,
        child: {
          kind: "RemovedNode",
          parts: parts([5], [leaf([4])]),
          isUnderflow: false,
        },
      }),
    ).toThrow();
  });

  test("子から消す前の状態を渡すと、例外を投げる", () => {
    const root = internal([3], [leaf([1, 2]), leaf([4])]);
    expect(() =>
      absorbChild(2)({
        kind: "KeyDelegatedToChild",
        node: root,
        key: 4,
        index: 1,
      }),
    ).toThrow();
  });
});
