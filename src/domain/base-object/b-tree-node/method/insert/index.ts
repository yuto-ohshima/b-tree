import * as BaseData from "../../../../base-data";
import type { BTreeNode } from "../..";
import { isOverflow } from "../is-overflow";
import { split } from "../split";

/**
 * ノードにキーと値を挿入する
 *
 * 返すノードは、キーが上限（2t - 1 個）を1個超えている場合がある。
 * その場合の分割は、呼び出し側（親）が行う。
 *
 * @param minimumDegree 最小次数
 * @param key 挿入するキー
 * @param value 挿入する値
 * @param node 挿入先のノード
 *
 * @returns 挿入後の新しいノード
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
     * キーが見つかった場合、値を更新する
     */
    if (BaseData.BTreeNodeKeyMethod.equal(node.keys[i], key)) {
      return {
        ...node,
        values: node.values.with(i, value),
      };
    }
    /**
     * リーフノードの場合、 i の位置にキーと値を挿入する
     */
    if (node.leaf) {
      return {
        ...node,
        keys: node.keys.toSpliced(i, 0, key),
        values: node.values.toSpliced(i, 0, value),
      };
    }

    const child = insert(minimumDegree, key, value)(node.children[i]);

    /**
     * 子ノードがオーバーフローしていない場合、子ノードを差し替える
     */
    if (!isOverflow(minimumDegree)(child)) {
      return {
        ...node,
        children: node.children.with(i, child),
      };
    }

    /**
     * 子ノードがオーバーフローしている場合、分割して中央のキーをこのノードに上げる
     */
    const splitted = split(child);
    return {
      ...node,
      keys: node.keys.toSpliced(i, 0, splitted.middleKey),
      values: node.values.toSpliced(i, 0, splitted.middleValue),
      children: node.children.toSpliced(i, 1, splitted.left, splitted.right),
    };
  };
