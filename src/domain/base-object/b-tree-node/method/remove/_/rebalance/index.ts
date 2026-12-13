import type * as BaseData from "../../../../../../base-data";
import type { BTreeNode } from "../../../..";
import { isUnderflow, merge } from "./_";

/**
 * i 番目の子ノードのキーが足りなければ補う
 *
 * 補い方は、次の順に試す。
 * 1. 左の兄弟に余裕があれば、1個借りる
 * 2. 右の兄弟に余裕があれば、1個借りる
 * 3. どちらも余裕がなければ、兄弟と併合する
 *
 * 併合した場合、このノード自身のキーが足りなくなる場合がある。
 * その場合の補充は、呼び出し側（親）が行う。
 *
 * @param minimumDegree 最小次数
 * @param i 補う子ノードの位置
 * @param node 親ノード
 *
 * @returns 補った後の新しい親ノード
 */
export const rebalance =
  (minimumDegree: BaseData.BTreeRootMinimumDegree, i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    /**
     * 子ノードのキーが足りている場合、何もしない
     */
    if (!isUnderflow(minimumDegree)(node.children[i])) {
      return node;
    }
    /**
     * 左の兄弟に余裕がある場合、左の兄弟から1個借りる
     */
    if (i > 0 && canLend(minimumDegree)(node.children[i - 1])) {
      return borrowFromLeft(i)(node);
    }
    /**
     * 右の兄弟に余裕がある場合、右の兄弟から1個借りる
     */
    if (
      i < node.children.length - 1 &&
      canLend(minimumDegree)(node.children[i + 1])
    ) {
      return borrowFromRight(i)(node);
    }
    /**
     * 左の兄弟がいる場合、左の兄弟と併合する
     */
    if (i > 0) {
      return mergeChildren(i - 1)(node);
    }
    /**
     * 一番左の子の場合、右の兄弟と併合する
     */
    return mergeChildren(i)(node);
  };

/**
 * 兄弟ノードが、キーを1個貸しても下限（t - 1 個）を下回らないかどうか
 *
 * @param minimumDegree 最小次数
 * @param siblingNode 兄弟ノード
 *
 * @returns キーを1個貸せるかどうか
 */
const canLend =
  (minimumDegree: BaseData.BTreeRootMinimumDegree) =>
  <V>(siblingNode: BTreeNode<V>): boolean => {
    /**
     * 兄弟ノードのキーが最小次数より多ければ、キーを1個貸せる
     */
    return siblingNode.keys.length > minimumDegree - 1;
  };

/**
 * 左の兄弟からキーを1個借りる（右回転）
 *
 * 親の i - 1 番目のキーを子ノードの先頭に下ろし、
 * 左の兄弟の最後のキーを親の i - 1 番目に上げる。
 *
 * @param i キーが足りない子ノードの位置
 * @param node 親ノード
 *
 * @returns 借りた後の新しい親ノード
 */
const borrowFromLeft =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const leftNode = node.children[i - 1];
    /**
     * 左の兄弟のキーと値を1個削除した新しいノードを作成する
     */
    const nextLeftNode: BTreeNode<V> = {
      ...leftNode,
      keys: leftNode.keys.slice(0, -1),
      values: leftNode.values.slice(0, -1),
      children: leftNode.children.slice(0, -1),
    };

    const childNode = node.children[i];
    /**
     * 子ノードのキーと値を1個追加した新しいノードを作成する
     */
    const nextChildNode: BTreeNode<V> = {
      ...childNode,
      keys: [node.keys[i - 1], ...childNode.keys],
      values: [node.values[i - 1], ...childNode.values],
      /**
       * 左の兄弟がリーフノードの場合、 children は空なので何も移らない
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
 * 親の i 番目のキーを子ノードの末尾に下ろし、
 * 右の兄弟の最初のキーを親の i 番目に上げる。
 *
 * @param i キーが足りない子ノードの位置
 * @param node 親ノード
 *
 * @returns 借りた後の新しい親ノード
 */
const borrowFromRight =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const childNode = node.children[i];
    const rightNode = node.children[i + 1];

    /**
     * 子ノードのキーと値を1個追加した新しいノードを作成する
     */
    const nextChildNode: BTreeNode<V> = {
      ...childNode,
      keys: [...childNode.keys, node.keys[i]],
      values: [...childNode.values, node.values[i]],
      /**
       * 右の兄弟がリーフノードの場合、 children は空なので何も移らない
       */
      children: [...childNode.children, ...rightNode.children.slice(0, 1)],
    };
    /**
     * 右の兄弟のキーと値を1個削除した新しいノードを作成する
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
 * j 番目と j + 1 番目の子ノードを、間にある親の j 番目のキーを下ろして併合する
 *
 * @param j 左の子ノードの位置（間にある親のキーの位置でもある）
 * @param node 親ノード
 *
 * @returns 併合した後の新しい親ノード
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
