import type { BTreeNode } from "@dop/b-tree-node/data";
import { equal, type Key, lowerBound } from "@dop/key";
import { elementAt } from "@util";
import { rebalance, rightmostLeaf } from "./_";

/**
 * ノードとその子孫から key を取り除いた、新しいノードを返す
 *
 * key が見つからなければ、受け取ったノードをそのまま返す。
 * 返すノードはキーが下限（t - 1 個）より1個少ないことがあり、そのときの補充は親が行う。
 */
export const removeNode =
  (minimumDegree: number, key: Key) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const i = lowerBound(key)(node.keys);

    if (equal(node.keys[i], key)) {
      // 葉にあれば、i の位置のキーと値を消すだけで済む
      if (node.leaf) {
        return {
          ...node,
          keys: node.keys.toSpliced(i, 1),
          values: node.values.toSpliced(i, 1),
        };
      }
      // 葉以外にあれば、直前のキー（左の子の下で一番大きいキー）を i の位置に移し、
      // 左の子の下からそのキーを消す。左の子のキーが足りなくなったら補う
      const leaf = rightmostLeaf(elementAt(i)(node.children));
      const last = leaf.keys.length - 1;
      const predecessorKey = elementAt(last)(leaf.keys);
      return rebalance(
        minimumDegree,
        i,
      )({
        ...node,
        keys: node.keys.with(i, predecessorKey),
        values: node.values.with(i, elementAt(last)(leaf.values)),
        children: node.children.with(
          i,
          removeNode(
            minimumDegree,
            predecessorKey,
          )(elementAt(i)(node.children)),
        ),
      });
    }
    // 葉まで来ても見つからないので、何もしない
    if (node.leaf) {
      return node;
    }
    // key があるとすれば children[i] の下なので、そこから消す。子のキーが足りなくなったら補う
    return rebalance(
      minimumDegree,
      i,
    )({
      ...node,
      children: node.children.with(
        i,
        removeNode(minimumDegree, key)(elementAt(i)(node.children)),
      ),
    });
  };
