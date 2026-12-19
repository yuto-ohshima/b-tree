import type { Parts } from "@dop/b-tree-node/data";
import { buildNode } from "@dop/b-tree-node/method/build-node";
import { toParts } from "@dop/b-tree-node/method/to-parts";
import { elementAt } from "@util";

/**
 * 左の兄弟 children[i - 1] から、親を経由して組を1つ、足りなくなった children[i]（short）に移す
 *
 * @example
 * // children[1] が空になったので、左の兄弟の末尾 2 を親に上げ、親の 3 を下ろす
 * //        [3]                  [2]
 * //    ┌────┴───┐      →     ┌──┴──┐
 * // [1 | 2]    (空)         [1]   [3]
 * borrowFromLeft(1, short)(parts);
 */
export const borrowFromLeft =
  <V>(i: number, short: Parts<V>) =>
  (parts: Parts<V>): Parts<V> => {
    const left = toParts(elementAt(i - 1)(parts.children));
    const last = elementAt(left.entries.length - 1)(left.entries);

    const nextLeft = buildNode({
      entries: left.entries.slice(0, -1),
      children: left.children.slice(0, -1),
    });
    const nextChild = buildNode({
      entries: [elementAt(i - 1)(parts.entries), ...short.entries],
      children: [...left.children.slice(-1), ...short.children],
    });
    return {
      entries: parts.entries.with(i - 1, last),
      children: parts.children.toSpliced(i - 1, 2, nextLeft, nextChild),
    };
  };
