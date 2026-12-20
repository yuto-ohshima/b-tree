import type {
  BTreeNode,
  InternalBTreeNode,
  LeafBTreeNode,
  Parts,
} from "@dop/b-tree-node";
import { remove } from "@dop/b-tree-node/method/remove";
import type { Key } from "@dop/key";
import { toNonEmpty } from "@util";
import { describe, expect, test } from "vitest";
import { removeFromChild } from ".";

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

describe("removeFromChild", () => {
  //        [3]
  //    ┌────┴───┐
  // [1 | 2]    [4]
  const root = internal([3], [leaf([1, 2]), leaf([4])]);

  test("子に任せた 4 を右の子 [4] から消すと、子は空になり下限を下回る", () => {
    expect(
      removeFromChild(
        2,
        remove,
      )({ kind: "KeyDelegatedToChild", node: root, key: 4, index: 1 }),
    ).toEqual({
      kind: "ChildRemoved",
      parent: parts([3], [leaf([1, 2]), leaf([4])]),
      index: 1,
      child: { kind: "RemovedNode", parts: parts([]), isUnderflow: true },
    });
  });

  test("子に任せた 9 が子の下になければ、子は変わらない", () => {
    expect(
      removeFromChild(
        2,
        remove,
      )({ kind: "KeyDelegatedToChild", node: root, key: 9, index: 1 }),
    ).toEqual({
      kind: "ChildRemoved",
      parent: parts([3], [leaf([1, 2]), leaf([4])]),
      index: 1,
      child: { kind: "RemovedNode", parts: parts([4]), isUnderflow: false },
    });
  });

  test("親の 3 を直前の組 2 に置き換え、左の子 [1 | 2] から 2 を消す", () => {
    expect(
      removeFromChild(
        2,
        remove,
      )({
        kind: "PredecessorFound",
        node: root,
        index: 0,
        predecessor: { key: 2, value: "v2" },
      }),
    ).toEqual({
      kind: "ChildRemoved",
      parent: parts([2], [leaf([1, 2]), leaf([4])]),
      index: 0,
      child: { kind: "RemovedNode", parts: parts([1]), isUnderflow: false },
    });
  });

  test("直前の組を探す前の状態を渡すと、例外を投げる", () => {
    expect(() =>
      removeFromChild(
        2,
        remove,
      )({ kind: "KeyLocatedInInternal", node: root, index: 0 }),
    ).toThrow();
  });
});
