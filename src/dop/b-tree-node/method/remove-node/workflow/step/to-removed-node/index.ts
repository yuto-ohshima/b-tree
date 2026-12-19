import type { BTreeNode } from "@dop/b-tree-node/data";
import type {
  CheckedNode,
  RemovedNode,
  RemoveNodeError,
  SearchedKey,
} from "@dop/b-tree-node/method/remove-node/workflow/state";
import { toParts } from "@dop/b-tree-node/method/to-parts";
import type { Key } from "@dop/key";
import { Result } from "@praha/byethrow";
import { toAbsorbedParent } from "../to-absorbed-parent";

/**
 * 子から key を消す関数（removeNode を受け取る）
 * toRemovedNode から removeNode を import すると循環するので、引数で受け取る
 */
type RemoveFromChild = (
  minimumDegree: number,
  key: Key,
) => <V>(node: BTreeNode<V>) => Result.Result<CheckedNode<V>, RemoveNodeError>;

/**
 * 探した結果に応じて、このノードから key を消す
 * 子から消すときは、渡された removeFromChild を使い、その結果を取り込む
 * 子から消すのに失敗したら、その失敗をそのまま返す
 *
 * @example
 * // t = 2、[1 | 2] はキー 1 と 2 を持つノード（値は省略）
 *
 * // 葉で見つけた：その組を消す
 * toRemovedNode(2, removeNode)({ kind: "found-in-leaf", node: [1 | 2], index: 0 });
 * // => 成功 { entries: [2], children: [] }
 *
 * // 内部ノードで見つけた：直前の組 2 を 3 の位置に移し、左の子から 2 を消す
 * //        [3]                 [2]
 * //    ┌────┴───┐     →     ┌──┴──┐
 * // [1 | 2]    [4]         [1]   [4]
 * toRemovedNode(2, removeNode)(toSearchedKey(3)(根) の成功の値);
 *
 * // 子に任せた：右の子 [4] から 4 を消し、空になった子を左の兄弟から借りて直す
 * //        [3]                 [2]
 * //    ┌────┴───┐     →     ┌──┴──┐
 * // [1 | 2]    [4]         [1]   [3]
 * toRemovedNode(2, removeNode)(toSearchedKey(4)(根) の成功の値);
 *
 * // 見つからなかった：何も変えない
 * toRemovedNode(2, removeNode)({ kind: "not-found", node: [4] });
 * // => 成功 { entries: [4], children: [] }
 */
export const toRemovedNode =
  <V>(minimumDegree: number, removeFromChild: RemoveFromChild) =>
  (
    searched: SearchedKey<V>,
  ): Result.Result<RemovedNode<V>, RemoveNodeError> => {
    switch (searched.kind) {
      case "found-in-leaf":
        return Result.succeed({
          entries: searched.node.entries.toSpliced(searched.index, 1),
          children: [],
        });
      case "found-in-internal":
        return Result.pipe(
          removeFromChild(
            minimumDegree,
            searched.predecessor.key,
          )(searched.child),
          Result.andThen((checked: CheckedNode<V>) =>
            toAbsorbedParent(
              minimumDegree,
              searched.index,
              checked,
            )({
              entries: searched.node.entries.with(
                searched.index,
                searched.predecessor,
              ),
              children: searched.node.children,
            }),
          ),
        );
      case "delegated-to-child":
        return Result.pipe(
          removeFromChild(minimumDegree, searched.key)(searched.child),
          Result.andThen((checked: CheckedNode<V>) =>
            toAbsorbedParent(
              minimumDegree,
              searched.index,
              checked,
            )(toParts(searched.node)),
          ),
        );
      case "not-found":
        return Result.succeed(toParts(searched.node));
    }
  };
