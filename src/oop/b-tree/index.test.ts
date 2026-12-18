import { check, random } from "@oop/test";
import { describe, expect, test } from "vitest";
import { BTree } from ".";

describe("BTree", () => {
  describe("constructor", () => {
    test("キーを1つも持たない木を作る", () => {
      const tree = new BTree<string>(2);
      expect(tree.entries()).toEqual([]);
    });

    test.each([1, 0, -1, 2.5, Number.NaN])(
      "最小次数が %d なら例外を投げる",
      (t) => {
        expect(() => new BTree<string>(t)).toThrow();
      },
    );
  });

  describe("search", () => {
    test("空の木では何も見つからない", () => {
      const tree = new BTree<string>(2);
      expect(tree.search(1)).toBeUndefined();
    });
  });

  describe("insert", () => {
    test("同じキーを入れると値が置き換わる", () => {
      const tree = new BTree<string>(2);
      tree.insert(1, "a");
      tree.insert(1, "b");
      expect(tree.search(1)).toBe("b");
      expect(tree.entries()).toEqual([[1, "b"]]);
    });
  });

  describe("remove", () => {
    test("ないキーを remove すると false を返し、中身は変わらない", () => {
      const tree = new BTree<string>(2);
      tree.insert(1, "a");
      expect(tree.remove(2)).toBe(false);
      expect(tree.entries()).toEqual([[1, "a"]]);
    });

    test("あるキーを remove すると true を返し、見つからなくなる", () => {
      const tree = new BTree<string>(2);
      tree.insert(1, "a");
      expect(tree.remove(1)).toBe(true);
      expect(tree.search(1)).toBeUndefined();
    });
  });

  test.each([2, 3, 5])(
    "t = %i でランダムに insert / remove しても Map と同じ結果になる",
    (t) => {
      const next = random(t);
      const ref = new Map<number, string>();
      const tree = new BTree<string>(t);

      for (let n = 0; n < 5000; n++) {
        const key = Math.floor(next() * 500);
        if (next() < 0.6) {
          tree.insert(key, `v${key}`);
          ref.set(key, `v${key}`);
        } else {
          expect(tree.remove(key)).toBe(ref.delete(key));
        }
        check(tree);
      }

      expect(tree.entries()).toEqual(
        [...ref.entries()].sort((a, b) => a[0] - b[0]),
      );
      for (let key = 0; key < 500; key++) {
        expect(tree.search(key)).toBe(ref.get(key));
      }
    },
  );
});
