import type { BTreeNode, LeafBTreeNode, Parts } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { describe, expect, test } from "vitest";
import { checkUnderflow } from ".";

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

describe("checkUnderflow", () => {
  describe("葉から消した後", () => {
    test("[1] が残れば、下限を保つ", () => {
      expect(
        checkUnderflow(2)({ kind: "RemovedFromLeaf", parts: parts([1]) }),
      ).toEqual({ kind: "RemovedNode", parts: parts([1]), isUnderflow: false });
    });

    test("空になれば、下限を下回る", () => {
      expect(
        checkUnderflow(2)({ kind: "RemovedFromLeaf", parts: parts([]) }),
      ).toEqual({ kind: "RemovedNode", parts: parts([]), isUnderflow: true });
    });
  });

  describe("葉に key がなかった", () => {
    test("[1] は変えずに、下限を保つ", () => {
      expect(
        checkUnderflow(2)({ kind: "KeyNotFoundInLeaf", node: leaf([1]) }),
      ).toEqual({ kind: "RemovedNode", parts: parts([1]), isUnderflow: false });
    });

    test("空の葉は変えずに、下限を下回ったままになる", () => {
      expect(
        checkUnderflow(2)({ kind: "KeyNotFoundInLeaf", node: leaf([]) }),
      ).toEqual({ kind: "RemovedNode", parts: parts([]), isUnderflow: true });
    });
  });

  describe("子の結果を取り込んだ後", () => {
    test("キーが [2] なら、下限を保つ", () => {
      //      [2]
      //    ┌──┴──┐
      //   [1]   [4]
      const absorbed = parts([2], [leaf([1]), leaf([4])]);
      expect(
        checkUnderflow(2)({ kind: "ChildAbsorbed", parts: absorbed }),
      ).toEqual({ kind: "RemovedNode", parts: absorbed, isUnderflow: false });
    });

    test("併合でキーがなくなれば、下限を下回る", () => {
      // キーなし、子は [1 | 3] だけ
      const absorbed = parts([], [leaf([1, 3])]);
      expect(
        checkUnderflow(2)({ kind: "ChildAbsorbed", parts: absorbed }),
      ).toEqual({ kind: "RemovedNode", parts: absorbed, isUnderflow: true });
    });
  });

  test("t = 3 なら、キーが1個残っても下限を下回る", () => {
    expect(
      checkUnderflow(3)({ kind: "RemovedFromLeaf", parts: parts([1]) }),
    ).toEqual({ kind: "RemovedNode", parts: parts([1]), isUnderflow: true });
  });

  test("葉から消す前の状態を渡すと、例外を投げる", () => {
    expect(() =>
      checkUnderflow(2)({
        kind: "KeyLocatedInLeaf",
        node: leaf([1, 2]),
        index: 0,
      }),
    ).toThrow();
  });
});
