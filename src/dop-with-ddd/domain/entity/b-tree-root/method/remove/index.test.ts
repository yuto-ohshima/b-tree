import { BTreeRootMethod } from "@dop-with-ddd/domain";
import { entries } from "@dop-with-ddd/test";
import { describe, expect, test } from "vitest";

describe("BTreeRootMethod.remove", () => {
  test("ない キーを remove しても中身は変わらない", () => {
    const tree = BTreeRootMethod.insert(
      1,
      "a",
    )(BTreeRootMethod.init<string>({ minimumDegree: 2 }));
    expect(entries(BTreeRootMethod.remove(2)(tree).root)).toEqual([[1, "a"]]);
  });

  test("remove しても元の木は変わらない", () => {
    const before = BTreeRootMethod.insert(
      1,
      "a",
    )(BTreeRootMethod.init<string>({ minimumDegree: 2 }));
    const snapshot = JSON.parse(JSON.stringify(before));
    BTreeRootMethod.remove(1)(before);
    expect(before).toEqual(snapshot);
  });
});
