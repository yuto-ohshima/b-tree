import type { BTree } from "@dop/b-tree/data";
import { buildNode, removeNode } from "@dop/b-tree-node";
import type { Key } from "@dop/key";
import { elementAt } from "@util";

/**
 * key を取り除いた、新しい木を返す
 * key がなければ、中身は変わらない
 *
 * 根はキーが下限を下回ってもよいので、足りなくなった根もそのままノードにする
 * ただし、根のキーがなくなり子が1つだけ残ったら、その子を新しい根にする（木が1段低くなる）
 *
 * @throws {Error} 木が壊れていたとき（正しく作った木では起きない）
 *
 * @example
 * // t = 2 で 4 を消すと、根の 3 と左の子 [1] が併合され、木が1段低くなる
 * //      [3]
 * //    ┌──┴──┐    →    [1 | 3]
 * //   [1]   [4]
 * remove(4)(tree);
 *
 * // ないキーを消しても、中身は変わらない
 * remove(9)(tree);
 */
export const remove =
  (key: Key) =>
  <V>(tree: BTree<V>): BTree<V> => {
    const result = removeNode(tree.minimumDegree, key)(tree.root);
    switch (result.kind) {
      case "BalancedNode":
        return { ...tree, root: result.node };
      case "UnderflowedNode": {
        const { entries, children } = result.removed;
        return {
          ...tree,
          root:
            entries.length === 0 && children.length > 0
              ? elementAt(0)(children)
              : buildNode(result.removed),
        };
      }
      default:
        throw new Error("Invalid remove kind");
    }
  };
