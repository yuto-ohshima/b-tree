import { elementAt } from "@util";
import {
  emptyNode,
  insertNode,
  isOverflow,
  removeNode,
  searchNode,
  splitNode,
} from "../../b-tree-node";
import type { Key } from "../../key";
import { type BTree, MINIMUM_DEGREE_LOWER_BOUND } from "../data";

/**
 * 最小次数として使える値か（2以上の整数か）
 *
 * データの表現（ただの number）と、その値が満たすべき条件を分けておき、
 * 外から値を受け取るところ（init）でだけ確かめる。
 */
export const isValidMinimumDegree = (value: number): boolean => {
  return Number.isInteger(value) && value >= MINIMUM_DEGREE_LOWER_BOUND;
};

/**
 * キーを1つも持たない木を返す
 *
 * @throws {Error} 最小次数が2以上の整数でないとき
 */
export const init = <V>({
  minimumDegree,
}: {
  minimumDegree: number;
}): BTree<V> => {
  if (!isValidMinimumDegree(minimumDegree)) {
    throw new Error(
      `最小次数は${MINIMUM_DEGREE_LOWER_BOUND}以上の整数でなければなりません`,
    );
  }
  return { root: emptyNode<V>(), minimumDegree };
};

/**
 * key に対応する値を返す
 *
 * @returns 見つからなければ undefined
 */
export const search =
  (key: Key) =>
  <V>(tree: BTree<V>): V | undefined => {
    return searchNode(key)(tree.root);
  };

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
