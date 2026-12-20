import type * as StateMachine from "@dop/b-tree-node/method/remove-node/workflow/state-machine";
import { toParts } from "@dop/b-tree-node/method/to-parts";
import { absorbChild } from "./helper";

/**
 * 探した結果に応じて、このノードから key を消す
 * 子から消すときは、渡された removeNode を使い、その結果を取り込む
 *
 * @example
 * // t = 2、[1 | 2] はキー 1 と 2 を持つノード（値は省略）
 *
 * // 葉で見つけた：その組を消す
 * toRemovedNode(2, removeNode)({ kind: "FoundInLeaf", node: [1 | 2], index: 0 });
 * // => { entries: [2], children: [] }
 *
 * // 内部ノードで見つけた：直前の組 2 を 3 の位置に移し、左の子から 2 を消す
 * //        [3]                 [2]
 * //    ┌────┴───┐     →     ┌──┴──┐
 * // [1 | 2]    [4]         [1]   [4]
 * toRemovedNode(2, removeNode)(initialize(3)(根));
 *
 * // 子に任せた：右の子 [4] から 4 を消し、空になった子を左の兄弟から借りて直す
 * //        [3]                 [2]
 * //    ┌────┴───┐     →     ┌──┴──┐
 * // [1 | 2]    [4]         [1]   [3]
 * toRemovedNode(2, removeNode)(initialize(4)(根));
 *
 * // 見つからなかった：何も変えない
 * toRemovedNode(2, removeNode)({ kind: "NotFound", node: [4] });
 * // => { entries: [4], children: [] }
 */
export const toRemovedNode: StateMachine.ToRemovedNode =
  (minimumDegree, removeNode) => (searched) => {
    switch (searched.kind) {
      case "FoundInLeaf":
        return {
          entries: searched.node.entries.toSpliced(searched.index, 1),
          children: [],
        };
      case "FoundInInternal":
        return absorbChild(
          minimumDegree,
          searched.index,
          removeNode(minimumDegree, searched.predecessor.key)(searched.child),
        )({
          entries: searched.node.entries.with(
            searched.index,
            searched.predecessor,
          ),
          children: searched.node.children,
        });
      case "DelegatedToChild":
        return absorbChild(
          minimumDegree,
          searched.index,
          removeNode(minimumDegree, searched.key)(searched.child),
        )(toParts(searched.node));
      case "NotFound":
        return toParts(searched.node);
    }
  };
