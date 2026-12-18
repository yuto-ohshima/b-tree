import { BTreeNode } from "../b-tree-node";

/**
 * 最小次数の下限
 */
const MINIMUM_DEGREE_LOWER_BOUND = 2;

/**
 * B-tree
 *
 * キーは整数。insert と remove は、この木自身を書き換える。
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
    this.rootNode = new BTreeNode<V>(minimumDegree);
  }

  /**
   * 根ノード。木の形を確かめたり表示したりするときに使う
   */
  get root(): BTreeNode<V> {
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
   * key と value を入れる。key がすでにあれば値を置き換える
   */
  insert(key: number, value: V): void {
    /**
     * 根が満杯なら、新しい根の下で分割してから入れる（木が1段高くなる）
     */
    if (this.rootNode.isFull) {
      const newRoot = new BTreeNode<V>(this.minimumDegree);
      newRoot.children.push(this.rootNode);
      newRoot.splitChild(0);
      this.rootNode = newRoot;
    }
    this.rootNode.insertNonFull(key, value);
  }

  /**
   * key を取り除く
   *
   * @returns key があって取り除いたら true
   */
  remove(key: number): boolean {
    const removed = this.rootNode.remove(key);

    /**
     * 根のキーがなくなり子が1つだけ残ったら、その子を新しい根にする（木が1段低くなる）
     */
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
