import type { Parts } from "@dop/b-tree-node/data";
import { buildNode } from "@dop/b-tree-node/method/build-node";
import { toParts } from "@dop/b-tree-node/method/to-parts";
import { elementAt } from "@util";

/**
 * children[j] と children[j + 1] を、間の entries[j] を挟んで1つのノードにする
 *
 * 足りなくなった側の子は、parts.children の古いものではなく override で渡す
 *
 * @example
 * // children[0] の [1] と、空になった children[1] を、親の 3 を挟んで1つにする
 * //      [3]
 * //    ┌──┴──┐     →    entries []、children [[1 | 3]]
 * //   [1]   (空)
 * mergeChildren(0, { right: short })(parts);
 */
export const mergeChildren =
  <V>(j: number, override: { left?: Parts<V>; right?: Parts<V> }) =>
  (parts: Parts<V>): Parts<V> => {
    const left = override.left ?? toParts(elementAt(j)(parts.children));
    const right = override.right ?? toParts(elementAt(j + 1)(parts.children));
    const merged = buildNode({
      entries: [...left.entries, elementAt(j)(parts.entries), ...right.entries],
      children: [...left.children, ...right.children],
    });
    return {
      entries: parts.entries.toSpliced(j, 1),
      children: parts.children.toSpliced(j, 2, merged),
    };
  };
