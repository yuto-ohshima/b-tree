import type { BTree } from "@dop/b-tree/data";
import { insertNode } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { growRoot } from "./_";

/**
 * key と value を入れた、新しい木を返す
 * key がすでにあれば、値だけを value に置き換える
 *
 * 根が分かれたら、新しい根を作る（木が1段高くなる）
 * それ以外は insertNode に任せる
 *
 * @example
 * // t = 2 で、根 [1 | 2 | 3] に 4 を入れると、根が分かれて木が1段高くなる
 * //                          [3]
 * // [1 | 2 | 3]    →     ┌───┴───┐
 * //                   [1 | 2]   [4]
 *
 * insert(4, "d")(tree);
 * // 同じキーを入れると、値だけが置き換わる
 * search(1)(insert(1, "z")(tree)); // => "z"
 */
export const insert =
  <V>(key: Key, value: V) =>
  (tree: BTree<V>): BTree<V> => {
    const result = insertNode(tree.minimumDegree, key, value)(tree.root);
    switch (result.kind) {
      case "fit":
        return { ...tree, root: result.node };
      case "split":
        return { ...tree, root: growRoot(result) };
      default:
        throw new Error("Invalid insert kind");
    }
  };
