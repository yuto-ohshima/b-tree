import { BTreeRootMethod } from "@dop-with-ddd/domain";
import { describe, expect, test } from "vitest";

describe("BTreeRootMethod.search", () => {
  test("空の木では何も見つからない", () => {
    const tree = BTreeRootMethod.init<string>({ minimumDegree: 2 });
    expect(BTreeRootMethod.search(1)(tree)).toBeUndefined();
  });
});
