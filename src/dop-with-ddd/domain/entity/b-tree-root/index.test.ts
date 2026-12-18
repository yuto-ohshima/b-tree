import { BTreeRootMethod } from "@dop-with-ddd/domain";
import { check, entries, random } from "@dop-with-ddd/test";
import { describe, expect, test } from "vitest";

describe("BTreeRoot", () => {
  test.each([2, 3, 5])(
    "t = %i でランダムに insert / remove しても Map と同じ結果になる",
    (t) => {
      const next = random(t);
      const ref = new Map<number, string>();
      let tree = BTreeRootMethod.init<string>({ minimumDegree: t });

      for (let n = 0; n < 5000; n++) {
        const key = Math.floor(next() * 500);
        if (next() < 0.6) {
          tree = BTreeRootMethod.insert(key, `v${key}`)(tree);
          ref.set(key, `v${key}`);
        } else {
          tree = BTreeRootMethod.remove(key)(tree);
          ref.delete(key);
        }
        check(tree);
      }

      expect(entries(tree.root)).toEqual(
        [...ref.entries()].sort((a, b) => a[0] - b[0]),
      );
      for (let key = 0; key < 500; key++) {
        expect(BTreeRootMethod.search(key)(tree)).toBe(ref.get(key));
      }
    },
  );
});
