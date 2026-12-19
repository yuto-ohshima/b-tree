import type {
  BTreeNode,
  InsertedBTreeNode,
  Parts,
} from "@dop/b-tree-node/data";
import { buildNode } from "@dop/b-tree-node/method/build-node";
import { toParts } from "@dop/b-tree-node/method/to-parts";
import { equal, type Key, lowerBound } from "@dop/key";
import { elementAt } from "@util";
import { absorbInserted, isOverflow, splitNode } from "./_";

/**
 * ノードとその子孫に key と value を入れる
 *
 * key がすでにあれば、値だけを value に置き換える
 * 入れた結果このノードがあふれたら、2つに分けた結果を返す（取り込むのは親の責務）
 * あふれたノードをそのまま返すことはない
 *
 * @example
 * // t = 2（1つのノードのキーは3個まで）
 * // [1 | 3] はキー 1 と 3 を持つ葉（値は省略）
 *
 * // 収まるとき
 * insertNode(2, 2, "b")([1 | 3]);
 * // => { kind: "fit", node: [1 | 2 | 3] }
 *
 * // あふれるとき（[1 | 2 | 3 | 4] になるので、真ん中の 3 で分ける）
 * insertNode(2, 4, "d")([1 | 2 | 3]);
 * // => { kind: "split", middle: 3, left: [1 | 2], right: [4] }
 */
export const insertNode =
  <V>(minimumDegree: number, key: Key, value: V) =>
  (node: BTreeNode<V>): InsertedBTreeNode<V> => {
    const parts = toParts(node);
    const i = lowerBound(key)(parts.entries.map((entry) => entry.key));
    const entry = { key, value };

    // key がすでにあるので、値だけを置き換える（キーの数は変わらないので、あふれない）
    if (equal(parts.entries[i]?.key, key)) {
      return {
        kind: "fit",
        node: buildNode({ ...parts, entries: parts.entries.with(i, entry) }),
      };
    }

    // 葉なら i の位置に差し込み、葉でなければ children[i] に入れた結果を取り込む
    const next: Parts<V> =
      node.kind === "leaf"
        ? { ...parts, entries: parts.entries.toSpliced(i, 0, entry) }
        : absorbInserted(
            i,
            insertNode(minimumDegree, key, value)(elementAt(i)(node.children)),
          )(parts);

    // あふれたら、自分を2つに分けて親に返す
    return isOverflow(minimumDegree)(next)
      ? splitNode(next)
      : { kind: "fit", node: buildNode(next) };
  };
