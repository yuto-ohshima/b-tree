import { BTreeRootMethod } from "@dop-with-ddd/domain";
import { entries } from "@dop-with-ddd/test";
import { describe, expect, test } from "vitest";

describe("BTreeRootMethod.insert", () => {
  test("同じキーを入れると値が置き換わる", () => {
    const tree = [
      BTreeRootMethod.insert(1, "a"),
      BTreeRootMethod.insert(1, "b"),
    ].reduce(
      (acc, op) => op(acc),
      BTreeRootMethod.init<string>({ minimumDegree: 2 }),
    );
    expect(BTreeRootMethod.search(1)(tree)).toBe("b");
    expect(entries(tree.root)).toEqual([[1, "b"]]);
  });

  test("insert しても元の木は変わらない", () => {
    const before = BTreeRootMethod.insert(
      1,
      "a",
    )(BTreeRootMethod.init<string>({ minimumDegree: 2 }));
    const snapshot = JSON.parse(JSON.stringify(before));
    BTreeRootMethod.insert(2, "b")(before);
    expect(before).toEqual(snapshot);
  });
});
