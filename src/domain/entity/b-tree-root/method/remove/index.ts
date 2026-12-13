import type * as BaseData from "../../../../base-data";
import * as BaseObject from "../../../../base-object";
import type { BTreeRoot } from "../..";

/**
 * B-tree から key を取り除いた、新しい B-tree を返す
 *
 * key がなければ、中身は変わらない。
 *
 * @param key 取り除くキー
 * @param root 取り除く元の B-tree
 *
 * @returns key を取り除いた後の B-tree
 */
export const remove =
  (key: BaseData.BTreeNodeKey) =>
  <V>(root: BTreeRoot<V>): BTreeRoot<V> => {
    const node = BaseObject.BTreeNodeMethod.remove(
      root.minimumDegree,
      key,
    )(root.root);

    /**
     * 根のキーがなくなり子が1つだけ残ったら、その子を新しい根にする（木が1段低くなる）
     */
    if (node.keys.length === 0 && !node.leaf) {
      return {
        ...root,
        root: node.children[0],
      };
    }
    /**
     * それ以外は、そのまま新しい根にする
     */
    return {
      ...root,
      root: node,
    };
  };
