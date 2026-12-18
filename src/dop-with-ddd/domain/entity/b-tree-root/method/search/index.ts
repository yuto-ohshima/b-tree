import type * as BaseData from "@dop-with-ddd/domain/base-data";
import * as BaseObject from "@dop-with-ddd/domain/base-object";
import type { BTreeRoot } from "@dop-with-ddd/domain/entity/b-tree-root";

/**
 * B-tree から key を探し、対応する値を返す
 *
 * @param key 探すキー
 * @param root 探す B-tree
 *
 * @returns key に対応する値。見つからなければ undefined
 */
export const search =
  (key: BaseData.BTreeNodeKey) =>
  <V>(root: BTreeRoot<V>): V | undefined => {
    return BaseObject.BTreeNodeMethod.search(key)(root.root);
  };
