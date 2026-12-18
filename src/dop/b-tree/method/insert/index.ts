import type { BTree } from "@dop/b-tree/data";
import { insertNode, isOverflow, splitNode } from "@dop/b-tree-node";
import type { Key } from "@dop/key";

/**
 * key と value を入れた、新しい木を返す。key がすでにあれば、値だけを value に置き換える
 */
export const insert =
  <V>(key: Key, value: V) =>
  (tree: BTree<V>): BTree<V> => {
    const root = insertNode(tree.minimumDegree, key, value)(tree.root);

    // 根があふれていなければ、そのまま新しい根にする
    if (!isOverflow(tree.minimumDegree)(root)) {
      return { ...tree, root };
    }
    // 根があふれたので2つに分け、真ん中のキーだけを持つノードを新しい根にする（木が1段高くなる）
    const { middleKey, middleValue, left, right } = splitNode(root);
    return {
      ...tree,
      root: {
        keys: [middleKey],
        values: [middleValue],
        children: [left, right],
        leaf: false,
      },
    };
  };
