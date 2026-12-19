import * as Dop from "@dop";
import { random } from "@dop/test";
import { BTree } from "@oop/b-tree";
import type { ReadonlyBTreeNode } from "@oop/b-tree-node";
import { describe, expect, test } from "vitest";

/**
 * 木の形
 * 各ノードのキーと子の並びだけを取り出したもの
 */
type Shape = {
  readonly keys: ReadonlyArray<number>;
  readonly children: ReadonlyArray<Shape>;
};

/**
 * oop 版のノードから、木の形を取り出す
 */
const oopShape = (node: ReadonlyBTreeNode<string>): Shape => ({
  keys: [...node.keys],
  children: node.children.map(oopShape),
});

/**
 * dop 版のノードから、木の形を取り出す
 */
const dopShape = (node: Dop.BTreeNode<string>): Shape => ({
  keys: node.entries.map((entry) => entry.key),
  children: node.kind === "leaf" ? [] : node.children.map(dopShape),
});

describe("dop 版と oop 版", () => {
  test.each([2, 3, 5, 10])(
    "t = %i で同じ insert / remove をすると、毎回同じ形の木になる",
    (t) => {
      const next = random(t);
      let dop = Dop.init<string>({ minimumDegree: t });
      const oop = new BTree<string>(t);

      for (let n = 0; n < 5000; n++) {
        const key = Math.floor(next() * 500);
        if (next() < 0.6) {
          dop = Dop.insert(key, `v${key}`)(dop);
          oop.insert(key, `v${key}`);
        } else {
          dop = Dop.remove(key)(dop);
          oop.remove(key);
        }
        expect(oopShape(oop.root)).toEqual(dopShape(dop.root));
      }
    },
  );
});
