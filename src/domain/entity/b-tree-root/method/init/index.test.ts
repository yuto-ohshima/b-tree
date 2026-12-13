import { BTreeRootMethod } from "@domain";
import { entries } from "@test";
import { describe, expect, test } from "vitest";

describe("BTreeRootMethod.init", () => {
  test("キーを1つも持たない木を作る", () => {
    const tree = BTreeRootMethod.init<string>({ minimumDegree: 2 });
    expect(entries(tree.root)).toEqual([]);
  });
});
