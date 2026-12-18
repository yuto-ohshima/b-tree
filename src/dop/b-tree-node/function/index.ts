import { elementAt } from "@util";
import { equal, type Key, lowerBound } from "../../key";
import type { BTreeNode, Split } from "../data";

/**
 * キーを1つも持たない葉を返す
 */
export const emptyNode = <V>(): BTreeNode<V> => ({
  keys: [],
  values: [],
  children: [],
  leaf: true,
});

/**
 * key に対応する値を、ノードとその子孫から探す
 *
 * @returns 見つからなければ undefined
 */
export const searchNode =
  (key: Key) =>
  <V>(node: BTreeNode<V>): V | undefined => {
    const i = lowerBound(key)(node.keys);

    if (equal(node.keys[i], key)) {
      return node.values[i];
    }
    if (node.leaf) {
      return undefined;
    }
    return searchNode(key)(elementAt(i)(node.children));
  };

/**
 * ノードとその子孫に key と value を入れた、新しいノードを返す
 *
 * key がすでにあれば、値だけを value に置き換える。
 * 返すノードはキーが上限（2t - 1 個）より1個多いことがあり、そのときの分割は親が行う。
 */
export const insertNode =
  <V>(minimumDegree: number, key: Key, value: V) =>
  (node: BTreeNode<V>): BTreeNode<V> => {
    const i = lowerBound(key)(node.keys);

    // key がすでにあるので、値だけを置き換える
    if (equal(node.keys[i], key)) {
      return { ...node, values: node.values.with(i, value) };
    }
    // 葉なので、i の位置にキーと値を差し込む
    if (node.leaf) {
      return {
        ...node,
        keys: node.keys.toSpliced(i, 0, key),
        values: node.values.toSpliced(i, 0, value),
      };
    }

    const child = insertNode(
      minimumDegree,
      key,
      value,
    )(elementAt(i)(node.children));

    // 子があふれていなければ、子を入れ替えるだけで済む
    if (!isOverflow(minimumDegree)(child)) {
      return { ...node, children: node.children.with(i, child) };
    }
    // 子があふれたので2つに分け、真ん中のキーをこのノードの i の位置に上げる
    const { middleKey, middleValue, left, right } = splitNode(child);
    return {
      ...node,
      keys: node.keys.toSpliced(i, 0, middleKey),
      values: node.values.toSpliced(i, 0, middleValue),
      children: node.children.toSpliced(i, 1, left, right),
    };
  };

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

/**
 * ノードのキーが上限（2t - 1 個）を超えているか
 */
export const isOverflow =
  (minimumDegree: number) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.keys.length > 2 * minimumDegree - 1;
  };

/**
 * ノードを真ん中のキーで左右に分ける
 */
export const splitNode = <V>(node: BTreeNode<V>): Split<V> => {
  const mid = Math.floor(node.keys.length / 2);
  return {
    middleKey: elementAt(mid)(node.keys),
    middleValue: elementAt(mid)(node.values),
    left: {
      keys: node.keys.slice(0, mid),
      values: node.values.slice(0, mid),
      children: node.children.slice(0, mid + 1),
      leaf: node.leaf,
    },
    right: {
      keys: node.keys.slice(mid + 1),
      values: node.values.slice(mid + 1),
      children: node.children.slice(mid + 1),
      leaf: node.leaf,
    },
  };
};

/**
 * ノードのキーが下限（t - 1 個）を下回っているか
 */
const isUnderflow =
  (minimumDegree: number) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.keys.length < minimumDegree - 1;
  };

/**
 * キーを1個渡しても、下限（t - 1 個）を下回らないか
 */
const canLend =
  (minimumDegree: number) =>
  <V>(node: BTreeNode<V>): boolean => {
    return node.keys.length > minimumDegree - 1;
  };

/**
 * ノードの下で一番右にある葉
 */
const rightmostLeaf = <V>(node: BTreeNode<V>): BTreeNode<V> => {
  return node.leaf
    ? node
    : rightmostLeaf(elementAt(node.children.length - 1)(node.children));
};

/**
 * children[i] のキーが下限を下回っていたら、兄弟から借りるか併合して直した、新しいノードを返す
 *
 * 左の兄弟から借りる → 右の兄弟から借りる → 左の兄弟と併合する → 右の兄弟と併合する、の順に試す。
 */
const rebalance =
  (minimumDegree: number, i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const children = node.children;

    if (!isUnderflow(minimumDegree)(elementAt(i)(children))) {
      return node;
    }
    if (i > 0 && canLend(minimumDegree)(elementAt(i - 1)(children))) {
      return borrowFromLeft(i)(node);
    }
    if (
      i < children.length - 1 &&
      canLend(minimumDegree)(elementAt(i + 1)(children))
    ) {
      return borrowFromRight(i)(node);
    }
    return i > 0 ? mergeChildren(i - 1)(node) : mergeChildren(i)(node);
  };

/**
 * 左の兄弟 children[i - 1] から、親を経由してキーを1つ children[i] に移す
 */
const borrowFromLeft =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const left = elementAt(i - 1)(node.children);
    const child = elementAt(i)(node.children);
    const last = left.keys.length - 1;

    const nextLeft: BTreeNode<V> = {
      ...left,
      keys: left.keys.slice(0, -1),
      values: left.values.slice(0, -1),
      children: left.children.slice(0, -1),
    };
    const nextChild: BTreeNode<V> = {
      ...child,
      keys: [elementAt(i - 1)(node.keys), ...child.keys],
      values: [elementAt(i - 1)(node.values), ...child.values],
      children: [...left.children.slice(-1), ...child.children],
    };
    return {
      ...node,
      keys: node.keys.with(i - 1, elementAt(last)(left.keys)),
      values: node.values.with(i - 1, elementAt(last)(left.values)),
      children: node.children.toSpliced(i - 1, 2, nextLeft, nextChild),
    };
  };

/**
 * 右の兄弟 children[i + 1] から、親を経由してキーを1つ children[i] に移す
 */
const borrowFromRight =
  (i: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const child = elementAt(i)(node.children);
    const right = elementAt(i + 1)(node.children);

    const nextChild: BTreeNode<V> = {
      ...child,
      keys: [...child.keys, elementAt(i)(node.keys)],
      values: [...child.values, elementAt(i)(node.values)],
      children: [...child.children, ...right.children.slice(0, 1)],
    };
    const nextRight: BTreeNode<V> = {
      ...right,
      keys: right.keys.slice(1),
      values: right.values.slice(1),
      children: right.children.slice(1),
    };
    return {
      ...node,
      keys: node.keys.with(i, elementAt(0)(right.keys)),
      values: node.values.with(i, elementAt(0)(right.values)),
      children: node.children.toSpliced(i, 2, nextChild, nextRight),
    };
  };

/**
 * children[j] と children[j + 1] を、間の keys[j] を挟んで1つのノードにする
 */
const mergeChildren =
  (j: number) =>
  <V>(node: BTreeNode<V>): BTreeNode<V> => {
    const left = elementAt(j)(node.children);
    const right = elementAt(j + 1)(node.children);
    const merged: BTreeNode<V> = {
      keys: [...left.keys, elementAt(j)(node.keys), ...right.keys],
      values: [...left.values, elementAt(j)(node.values), ...right.values],
      children: [...left.children, ...right.children],
      leaf: left.leaf,
    };
    return {
      ...node,
      keys: node.keys.toSpliced(j, 1),
      values: node.values.toSpliced(j, 1),
      children: node.children.toSpliced(j, 2, merged),
    };
  };
