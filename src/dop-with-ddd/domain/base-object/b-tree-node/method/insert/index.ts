import * as BaseData from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object/b-tree-node";
import { elementAt } from "@util";
import { isOverflow } from "../is-overflow";
import { split } from "../split";

/**
 * ノードとその子孫に key と value を入れた、新しいノードを返す
 *
 * key がすでにあれば、値だけを value に置き換える。
 * 返すノードはキーが上限（2t - 1 個）より1個多いことがあり、そのときの分割は親が行う。
 *
 * @param minimumDegree 最小次数
 * @param key 入れるキー
 * @param value 入れる値
 * @param node 入れる先のノード
 *
 * @returns key と value を入れた後のノード
 */
export const insert =
  <V>(
    minimumDegree: BaseData.BTreeRootMinimumDegree,
    key: BaseData.BTreeNodeKey,
    value: V,
  ) =>
  (node: BTreeNode<V>): BTreeNode<V> => {
    const i = BaseData.BTreeNodeKeyMethod.lowerBound(key)(node.keys);

    /**
     * key がすでにあるので、値だけを置き換える
     */
    if (BaseData.BTreeNodeKeyMethod.equal(node.keys[i], key)) {
      return {
        ...node,
        values: node.values.with(i, value),
      };
    }
    /**
     * 葉なので、i の位置にキーと値を差し込む
     */
    if (node.leaf) {
      return {
        ...node,
        keys: node.keys.toSpliced(i, 0, key),
        values: node.values.toSpliced(i, 0, value),
      };
    }

    const child = insert(
      minimumDegree,
      key,
      value,
    )(elementAt(i)(node.children));

    /**
     * 子があふれていなければ、子を入れ替えるだけで済む
     */
    if (!isOverflow(minimumDegree)(child)) {
      return {
        ...node,
        children: node.children.with(i, child),
      };
    }

    /**
     * 子があふれたので2つに分け、真ん中のキーをこのノードの i の位置に上げる
     */
    const splitted = split(child);
    return {
      ...node,
      keys: node.keys.toSpliced(i, 0, splitted.middleKey),
      values: node.values.toSpliced(i, 0, splitted.middleValue),
      children: node.children.toSpliced(i, 1, splitted.left, splitted.right),
    };
  };
