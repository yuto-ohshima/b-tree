import { BTreeNode, type ReadonlyBTreeNode } from "../b-tree-node";

/**
 * 最小次数の下限
 */
const MINIMUM_DEGREE_LOWER_BOUND = 2;

/**
 * B-tree
 *
 * キーは整数
 * insert と remove は、この木自身を書き換える
 */
export class BTree<V> {
  private rootNode: BTreeNode<V>;

  /**
   * 空の木を作る
   *
   * @param minimumDegree 最小次数 t
   *
   * @throws {Error} 最小次数が2以上の整数でないとき
   */
  constructor(readonly minimumDegree: number) {
    if (
      !Number.isInteger(minimumDegree) ||
      minimumDegree < MINIMUM_DEGREE_LOWER_BOUND
    ) {
      throw new Error(
        `最小次数は${MINIMUM_DEGREE_LOWER_BOUND}以上の整数でなければなりません`,
      );
    }
    this.rootNode = new BTreeNode<V>();
  }

  /**
   * 根ノード
   * 木の形を確かめたり表示したりするときに使う
   *
   * 読むだけの型で返すので、外から木を書き換えることはできない
   */
  get root(): ReadonlyBTreeNode<V> {
    return this.rootNode;
  }

  /**
   * key に対応する値を返す
   *
   * @returns 見つからなければ undefined
   */
  search(key: number): V | undefined {
    return this.rootNode.search(key);
  }

  /**
   * key と value を入れる
   * key がすでにあれば値を置き換える
   *
   * 根が分かれたら、新しい根を作る（木が1段高くなる）
   * それ以外はノードに任せる
   */
  insert(key: number, value: V): void {
    const split = this.rootNode.insert(key, value, this.minimumDegree);
    if (split !== undefined) {
      this.rootNode = BTreeNode.growRoot(this.rootNode, split);
    }
  }

  /**
   * key を取り除く
   *
   * 根はキーが下限を下回ってもよいので、short は見ない
   * 根のキーがなくなり子が1つだけ残ったら、その子を新しい根にする（木が1段低くなる）
   *
   * @returns key があって取り除いたら true
   */
  remove(key: number): boolean {
    const { removed } = this.rootNode.remove(key, this.minimumDegree);
    if (this.rootNode.keys.length === 0 && !this.rootNode.isLeaf) {
      this.rootNode = this.rootNode.child(0);
    }
    return removed;
  }

  /**
   * キーと値の組を、昇順に並べて返す
   */
  entries(): Array<[number, V]> {
    return this.rootNode.entries();
  }
}
