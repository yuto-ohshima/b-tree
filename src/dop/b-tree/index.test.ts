import { check, entries, random } from "@dop/test";
import { describe, expect, test } from "vitest";
import { init, insert, remove, search } from ".";

describe("init", () => {
  test("キーを1つも持たない木を作る", () => {
    const tree = init<string>({ minimumDegree: 2 });
    expect(entries(tree.root)).toEqual([]);
  });

  test.each([1, 0, -1, 2.5, Number.NaN])(
    "最小次数が %d なら例外を投げる",
    (t) => {
      expect(() => init<string>({ minimumDegree: t })).toThrow();
    },
  );
});

describe("search", () => {
  test("空の木では何も見つからない", () => {
    const tree = init<string>({ minimumDegree: 2 });
    expect(search(1)(tree)).toBeUndefined();
  });
});

describe("insert", () => {
  test("同じキーを入れると値が置き換わる", () => {
    const tree = [insert(1, "a"), insert(1, "b")].reduce(
      (acc, op) => op(acc),
      init<string>({ minimumDegree: 2 }),
    );
    expect(search(1)(tree)).toBe("b");
    expect(entries(tree.root)).toEqual([[1, "b"]]);
  });

  test("insert しても元の木は変わらない", () => {
    const before = insert(1, "a")(init<string>({ minimumDegree: 2 }));
    const snapshot = JSON.parse(JSON.stringify(before));
    insert(2, "b")(before);
    expect(before).toEqual(snapshot);
  });
});

describe("remove", () => {
  test("ないキーを remove しても中身は変わらない", () => {
    const tree = insert(1, "a")(init<string>({ minimumDegree: 2 }));
    expect(entries(remove(2)(tree).root)).toEqual([[1, "a"]]);
  });

  test("remove しても元の木は変わらない", () => {
    const before = insert(1, "a")(init<string>({ minimumDegree: 2 }));
    const snapshot = JSON.parse(JSON.stringify(before));
    remove(1)(before);
    expect(before).toEqual(snapshot);
  });
});

test.each([2, 3, 5])(
  "t = %i でランダムに insert / remove しても Map と同じ結果になる",
  (t) => {
    const next = random(t);
    const ref = new Map<number, string>();
    let tree = init<string>({ minimumDegree: t });

    for (let n = 0; n < 5000; n++) {
      const key = Math.floor(next() * 500);
      if (next() < 0.6) {
        tree = insert(key, `v${key}`)(tree);
        ref.set(key, `v${key}`);
      } else {
        tree = remove(key)(tree);
        ref.delete(key);
      }
      check(tree);
    }

    expect(entries(tree.root)).toEqual(
      [...ref.entries()].sort((a, b) => a[0] - b[0]),
    );
    for (let key = 0; key < 500; key++) {
      expect(search(key)(tree)).toBe(ref.get(key));
    }
  },
);
