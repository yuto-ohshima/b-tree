import type * as BaseData from "../../../../../../../../base-data";
import type { BTreeNode } from "../../../../../../..";

/**
 * 左右のノードをマージして、親ノードから下ろしてくるキーを中央に配置した新しいノードを作成する
 *
 * @param middleKey 左右のノードの中央に配置するキー（親ノードから下ろしてくるキー）
 * @param middleValue 左右のノードの中央に配置する値
 * @param leftNode 左のノード
 * @param rightNode 右のノード
 *
 * @returns 左右のノードをマージして、親ノードから下ろしてくるキーを中央に配置した新しいノード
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
