import type * as BaseData from "@dop-with-ddd/domain/base-data";
import type { BTreeNode } from "@dop-with-ddd/domain/base-object";

/**
 * 左のノード、真ん中のキーと値、右のノードの順に並べて、1つのノードにまとめる
 *
 * split の逆の操作。兄弟どうしを併合するときに、間にある親のキーを下ろして使う。
 *
 * @param middleKey 左右のノードの間に入れるキー
 * @param middleValue 左右のノードの間に入れる値
 * @param leftNode 左のノード
 * @param rightNode 右のノード
 *
 * @returns まとめたノード
 */
export const merge =
  <V>(middleKey: BaseData.BTreeNodeKey, middleValue: V) =>
  (leftNode: BTreeNode<V>, rightNode: BTreeNode<V>): BTreeNode<V> => {
    return {
      keys: [...leftNode.keys, middleKey, ...rightNode.keys],
      values: [...leftNode.values, middleValue, ...rightNode.values],
      children: [...leftNode.children, ...rightNode.children],
      leaf: leftNode.leaf,
    };
  };
