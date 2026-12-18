import type * as BaseData from "@dop-with-ddd/domain/base-data";
import * as BaseObject from "@dop-with-ddd/domain/base-object";
import type { BTreeRoot } from "@dop-with-ddd/domain/entity/b-tree-root";

/**
 * B-tree に key と value を入れた、新しい B-tree を返す
 *
 * key がすでにあれば、値だけを value に置き換える。
 *
 * @param key 入れるキー
 * @param value 入れる値
 * @param root 入れる先の B-tree
 *
 * @returns key と value を入れた後の B-tree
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
     * 根があふれたので2つに分け、真ん中のキーだけを持つノードを新しい根にする（木が1段高くなる）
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
