import type { BTreeNode } from "@dop/b-tree-node/data";
import { equal, type Key, lowerBound } from "@dop/key";
import { elementAt } from "@util";
import { isOverflow } from "../is-overflow";
import { splitNode } from "../split-node";

/**
 * ノードとその子孫に key と value を入れた、新しいノードを返す
 *
 * key がすでにあれば、値だけを value に置き換える。
 * 返すノードはキーが上限（2t - 1 個）より1個多いことがあり、そのときの分割は親が行う。
 */
export const insertNode =
  <V>(minimumDegree: number, key: Key, value: V) =>
  (node: BTreeNode<V>): BTreeNode<V> => {
    const i = lowerBound(key)(node.keys);

    // key がすでにあるので、値だけを置き換える
    if (equal(node.keys[i], key)) {
      return { ...node, values: node.values.with(i, value) };
    }
    // 葉なので、i の位置にキーと値を差し込む
    if (node.leaf) {
      return {
        ...node,
        keys: node.keys.toSpliced(i, 0, key),
        values: node.values.toSpliced(i, 0, value),
      };
    }

    const child = insertNode(
      minimumDegree,
      key,
      value,
    )(elementAt(i)(node.children));

    // 子があふれていなければ、子を入れ替えるだけで済む
    if (!isOverflow(minimumDegree)(child)) {
      return { ...node, children: node.children.with(i, child) };
    }
    // 子があふれたので2つに分け、真ん中のキーをこのノードの i の位置に上げる
    const { middleKey, middleValue, left, right } = splitNode(child);
    return {
      ...node,
      keys: node.keys.toSpliced(i, 0, middleKey),
      values: node.values.toSpliced(i, 0, middleValue),
      children: node.children.toSpliced(i, 1, left, right),
    };
  };
