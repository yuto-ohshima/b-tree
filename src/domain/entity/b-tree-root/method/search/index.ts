import type * as BaseData from "../../../../base-data";
import * as BaseObject from "../../../../base-object";
import type { BTreeRoot } from "../..";

/**
 * B-tree からキーを探す
 *
 * @param key 探すキー
 * @param root 探す B-tree のルート
 *
 * @returns キーに対応する値。キーが見つからない場合は undefined。
 */
export const search =
  (key: BaseData.BTreeNodeKey) =>
  <V>(root: BTreeRoot<V>): V | undefined => {
    return BaseObject.BTreeNodeMethod.search(key)(root.root);
  };
