import type * as BaseData from "../../../../base-data";
import * as BaseObject from "../../../../base-object";
import type { BTreeRoot } from "../..";

/**
 * B-tree にキーと値を挿入する
 *
 * @param key 挿入するキー
 * @param value 挿入する値
 * @param root 挿入先の B-tree のルート
 *
 * @returns 挿入後の B-tree のルート
 */
export const insert =
  <V>(key: BaseData.BTreeNodeKey, value: V) =>
  (root: BTreeRoot<V>): BTreeRoot<V> => {
    const node = BaseObject.BTreeNodeMethod.insert(
      root.minimumDegree,
      key,
      value,
    )(root.root);

    /**
     * 根があふれていなければ、そのまま新しい根にする
     */
    if (!BaseObject.BTreeNodeMethod.isOverflow(root.minimumDegree)(node)) {
      return {
        ...root,
        root: node,
      };
    }

    /**
     * 根があふれていれば分割し、真ん中のキーだけを持つ新しい根を作る（木が1段高くなる）
     */
    const splitted = BaseObject.BTreeNodeMethod.split(node);
    return {
      ...root,
      root: {
        keys: [splitted.middleKey],
        values: [splitted.middleValue],
        children: [splitted.left, splitted.right],
        leaf: false,
      },
    };
  };
