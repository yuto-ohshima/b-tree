import type { BTree } from "@dop/b-tree/data";
import { removeNode } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { elementAt } from "@util";

/**
 * key を取り除いた、新しい木を返す。key がなければ、中身は変わらない
 */
export const remove =
  (key: Key) =>
  <V>(tree: BTree<V>): BTree<V> => {
    const root = removeNode(tree.minimumDegree, key)(tree.root);

    // 根のキーがなくなり子が1つだけ残ったら、その子を新しい根にする（木が1段低くなる）
    if (root.keys.length === 0 && !root.leaf) {
      return { ...tree, root: elementAt(0)(root.children) };
    }
    return { ...tree, root };
  };
