import type * as BaseData from "../../../../../../base-data";
import type { BTreeNode } from "../../../..";
import { isUnderflow, merge } from "./_";

/**
 * i 番目の子のキーが下限（t - 1 個）より少なければ、兄弟から借りるか兄弟と併合して補う
 *
 * 次の順に試す。
 * 1. 左の兄弟に余りがあれば、1個借りる
 * 2. 右の兄弟に余りがあれば、1個借りる
 * 3. どちらにも余りがなければ、兄弟と併合する
 *
 * 併合すると親のキーが1個減るので、このノード自身のキーが下限より少なくなることがある。
 * そのときの補充は、このノードの親が行う。
 *
 * @param minimumDegree 最小次数
 * @param i 調べる子の位置
 * @param node 親ノード
 *
 * @returns 補った後の親ノード
 */
export const rebalance =
  (minimumDegree: BaseData.BTreeRootMinimumDegree, i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    /**
     * 子のキーが足りていれば、何もしない
     */
    if (!isUnderflow(minimumDegree)(node.children[i])) {
      return node;
    }
    /**
     * 左の兄弟に余りがあれば、左から1個借りる
     */
    if (i > 0 && canLend(minimumDegree)(node.children[i - 1])) {
      return borrowFromLeft(i)(node);
    }
    /**
     * 右の兄弟に余りがあれば、右から1個借りる
     */
    if (
      i < node.children.length - 1 &&
      canLend(minimumDegree)(node.children[i + 1])
    ) {
      return borrowFromRight(i)(node);
    }
    /**
     * 左の兄弟がいれば、左の兄弟と併合する
     */
    if (i > 0) {
      return mergeChildren(i - 1)(node);
    }
    /**
     * 一番左の子なので、右の兄弟と併合する
     */
    return mergeChildren(i)(node);
  };


/**
 * 兄弟がキーを1個貸しても、下限（t - 1 個）を下回らないかどうかを返す
 *
 * @param minimumDegree 最小次数
 * @param siblingNode 兄弟ノード
 *
 * @returns キーが t 個以上あれば true
 */
const canLend =
  (minimumDegree: BaseData.BTreeRootMinimumDegree) =>
  <V>(siblingNode: BTreeNode<V>): boolean => {
    return siblingNode.keys.length > minimumDegree - 1;
  };

/**
 * 左の兄弟からキーを1個借りる（右回転）
 *
 * 親の i - 1 番目のキーを子の先頭に下ろし、左の兄弟の最後のキーを親の i - 1 番目に上げる。
 * 左の兄弟が葉でなければ、最後の子も一緒に移す。
 *
 * @param i キーが足りない子の位置
 * @param node 親ノード
 *
 * @returns 借りた後の親ノード
 */
const borrowFromLeft =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const leftNode = node.children[i - 1];
    /**
     * 左の兄弟から、最後のキー・値・子を外す
     */
    const nextLeftNode: BTreeNode<V> = {
      ...leftNode,
      keys: leftNode.keys.slice(0, -1),
      values: leftNode.values.slice(0, -1),
      children: leftNode.children.slice(0, -1),
    };

    const childNode = node.children[i];
    /**
     * 子の先頭に、親から下ろしたキーと値、左の兄弟から外した子を加える
     */
    const nextChildNode: BTreeNode<V> = {
      ...childNode,
      keys: [node.keys[i - 1], ...childNode.keys],
      values: [node.values[i - 1], ...childNode.values],
      /**
       * 左の兄弟が葉なら children は空なので、子は移らない
       */
      children: [...leftNode.children.slice(-1), ...childNode.children],
    };

    const lastKey = leftNode.keys.length - 1;
    return {
      ...node,
      keys: node.keys.with(i - 1, leftNode.keys[lastKey]),
      values: node.values.with(i - 1, leftNode.values[lastKey]),
      children: node.children.toSpliced(i - 1, 2, nextLeftNode, nextChildNode),
    };
  };

/**
 * 右の兄弟からキーを1個借りる（左回転）
 *
 * 親の i 番目のキーを子の末尾に下ろし、右の兄弟の最初のキーを親の i 番目に上げる。
 * 右の兄弟が葉でなければ、最初の子も一緒に移す。
 *
 * @param i キーが足りない子の位置
 * @param node 親ノード
 *
 * @returns 借りた後の親ノード
 */
const borrowFromRight =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const childNode = node.children[i];
    const rightNode = node.children[i + 1];

    /**
     * 子の末尾に、親から下ろしたキーと値、右の兄弟から外した子を加える
     */
    const nextChildNode: BTreeNode<V> = {
      ...childNode,
      keys: [...childNode.keys, node.keys[i]],
      values: [...childNode.values, node.values[i]],
      /**
       * 右の兄弟が葉なら children は空なので、子は移らない
       */
      children: [...childNode.children, ...rightNode.children.slice(0, 1)],
    };
    /**
     * 右の兄弟から、最初のキー・値・子を外す
     */
    const nextRightNode: BTreeNode<V> = {
      ...rightNode,
      keys: rightNode.keys.slice(1),
      values: rightNode.values.slice(1),
      children: rightNode.children.slice(1),
    };

    return {
      ...node,
      keys: node.keys.with(i, rightNode.keys[0]),
      values: node.values.with(i, rightNode.values[0]),
      children: node.children.toSpliced(i, 2, nextChildNode, nextRightNode),
    };
  };

/**
 * j 番目と j + 1 番目の子を、間にある親の j 番目のキーを下ろして1つにまとめる
 *
 * @param j 左の子の位置（間にある親のキーの位置と同じ）
 * @param node 親ノード
 *
 * @returns まとめた後の親ノード
 */
const mergeChildren =
  (j: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    return {
      ...node,
      keys: node.keys.toSpliced(j, 1),
      values: node.values.toSpliced(j, 1),
      children: node.children.toSpliced(
        j,
        2,
        merge(node.keys[j], node.values[j])(
          node.children[j],
          node.children[j + 1],
        ),
      ),
    };
  };
