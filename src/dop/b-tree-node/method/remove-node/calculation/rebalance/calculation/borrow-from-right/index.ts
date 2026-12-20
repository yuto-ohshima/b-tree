import type { Parts } from "@dop/b-tree-node/data";
import { buildNode } from "@dop/b-tree-node/method/build-node";
import { toParts } from "@dop/b-tree-node/method/to-parts";
import { elementAt } from "@util";

/**
 * 右の兄弟 children[i + 1] から、親を経由して組を1つ、足りなくなった children[i]（short）に移す
 *
 * @example
 * // children[0] が空になったので、右の兄弟の先頭 3 を親に上げ、親の 2 を下ろす
 * //      [2]                     [3]
 * //   ┌───┴────┐     →        ┌──┴──┐
 * // (空)    [3 | 4]          [2]   [4]
 * borrowFromRight(0, short)(parts);
 */
export const borrowFromRight =
  <V>(i: number, short: Parts<V>) =>
  (parts: Parts<V>): Parts<V> => {
    const right = toParts(elementAt(i + 1)(parts.children));
    const first = elementAt(0)(right.entries);

    const nextChild = buildNode({
      entries: [...short.entries, elementAt(i)(parts.entries)],
      children: [...short.children, ...right.children.slice(0, 1)],
    });
    const nextRight = buildNode({
      entries: right.entries.slice(1),
      children: right.children.slice(1),
    });
    return {
      entries: parts.entries.with(i, first),
      children: parts.children.toSpliced(i, 2, nextChild, nextRight),
    };
  };
