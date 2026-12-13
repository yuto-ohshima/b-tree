import type * as BaseData from "../../../../base-data";
import * as BaseObject from "../../../../base-object";
import type { BTreeRoot } from "../..";

/**
 * B-tree からキーを削除する
 *
 * @param key 削除するキー
 * @param root 削除元の B-tree のルート
 *
 * @returns 削除後の B-tree のルート
 */
export const remove =
  (key: BaseData.BTreeNodeKey) =>
  <V>(root: BTreeRoot<V>): BTreeRoot<V> => {
    const node = BaseObject.BTreeNodeMethod.remove(
      root.minimumDegree,
      key,
    )(root.root);

    /**
     * 根のキーがなくなり、子が1つだけ残った場合、その子を新しい根にする（木が1段低くなる）
     */
    if (node.keys.length === 0 && !node.leaf) {
      return {
        ...root,
        root: node.children[0],
      };
    }
    /**
     * それ以外の場合、そのまま新しい根にする
     */
    return {
      ...root,
      root: node,
    };
  };
