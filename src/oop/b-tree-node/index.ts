import { elementAt } from "@util";

/**
 * 外から読むだけのノード
 *
 * 木の形を確かめたり表示したりするときに使う。これを通してノードを書き換えることはできない。
 */
export type ReadonlyBTreeNode<V> = {
  readonly keys: ReadonlyArray<number>;
  readonly values: ReadonlyArray<V>;
  readonly children: ReadonlyArray<ReadonlyBTreeNode<V>>;
  readonly isLeaf: boolean;
};

/**
 * B-tree のノード
 *
 * キーと値を昇順に持ち、葉でなければ keys.length + 1 個の子を持つ。
 * children[i] の下には、keys[i - 1] より大きく keys[i] より小さいキーが入る。
 * 操作はすべて、このノード自身（と子孫）を書き換える。
 *
 * BTree の内部でだけ使う。外には ReadonlyBTreeNode として見せる。
 */
export class BTreeNode<V> implements ReadonlyBTreeNode<V> {
  /**
   * 昇順に並んだキー
   */
  private keyList: number[] = [];
  /**
   * keyList[i] に対応する値
   */
  private valueList: V[] = [];
  /**
   * 子ノード。葉なら空
   */
  private childList: BTreeNode<V>[] = [];

  /**
   * @param minimumDegree 最小次数 t。キーの数は t - 1 〜 2t - 1 個（根だけ 0 個から）
   */
  constructor(private readonly minimumDegree: number) {}

  /**
   * あふれた根 oldRoot を新しい根の下で分割し、新しい根を返す（木が1段高くなる）
   */
  static growRoot<V>(oldRoot: BTreeNode<V>): BTreeNode<V> {
    const newRoot = new BTreeNode<V>(oldRoot.minimumDegree);
    newRoot.childList.push(oldRoot);
    newRoot.splitChild(0);
    return newRoot;
  }

  /**
   * 昇順に並んだキー
   */
  get keys(): ReadonlyArray<number> {
    return this.keyList;
  }

  /**
   * keys[i] に対応する値
   */
  get values(): ReadonlyArray<V> {
    return this.valueList;
  }

  /**
   * 子ノード。葉なら空
   */
  get children(): ReadonlyArray<BTreeNode<V>> {
    return this.childList;
  }

  /**
   * 子を持たなければ葉
   */
  get isLeaf(): boolean {
    return this.childList.length === 0;
  }

  /**
   * キーが上限（2t - 1 個）を超えていれば、あふれている
   */
  get isOverflow(): boolean {
    return this.keyList.length > 2 * this.minimumDegree - 1;
  }

  /**
   * キーが下限（t - 1 個）を下回っていれば、足りない
   */
  private get isUnderflow(): boolean {
    return this.keyList.length < this.minimumDegree - 1;
  }

  /**
   * キーが t 個以上あれば、1個減っても下限（t - 1 個）を割らない
   */
  private get canLend(): boolean {
    return this.keyList.length >= this.minimumDegree;
  }

  /**
   * key に対応する値を、このノードとその子孫から探す
   *
   * @returns 見つからなければ undefined
   */
  search(key: number): V | undefined {
    const i = this.lowerBound(key);

    if (this.keyList[i] === key) {
      return this.valueList[i];
    }
    if (this.isLeaf) {
      return undefined;
    }
    return this.child(i).search(key);
  }

  /**
   * key と value を、このノードとその子孫に入れる。key がすでにあれば値を置き換える
   *
   * 葉まで下りて入れ、戻る途中で、あふれた子を分割する。
   * このノード自身はキーが上限より1個多くなることがあり、そのときの分割は親が行う。
   */
  insert(key: number, value: V): void {
    const i = this.lowerBound(key);

    /**
     * key がすでにあるので、値だけを置き換える
     */
    if (this.keyList[i] === key) {
      this.valueList[i] = value;
      return;
    }
    /**
     * 葉なので、i の位置にキーと値を差し込む
     */
    if (this.isLeaf) {
      this.keyList.splice(i, 0, key);
      this.valueList.splice(i, 0, value);
      return;
    }

    const target = this.child(i);
    target.insert(key, value);
    /**
     * 子があふれたので2つに分け、真ん中のキーをこのノードの i の位置に上げる
     */
    if (target.isOverflow) {
      this.splitChild(i);
    }
  }

  /**
   * あふれた子 children[i] を左右に分け、真ん中のキーをこのノードの i の位置に上げる
   */
  private splitChild(i: number): void {
    const left = this.child(i);
    const right = new BTreeNode<V>(this.minimumDegree);
    const mid = Math.floor(left.keyList.length / 2);
    const [middleKey, middleValue] = left.entryAt(mid);

    right.keyList = left.keyList.splice(mid + 1);
    right.valueList = left.valueList.splice(mid + 1);
    if (!left.isLeaf) {
      right.childList = left.childList.splice(mid + 1);
    }
    /**
     * left には真ん中のキーまでが残っているので、真ん中のキーを取り除く
     */
    left.keyList.pop();
    left.valueList.pop();

    this.keyList.splice(i, 0, middleKey);
    this.valueList.splice(i, 0, middleValue);
    this.childList.splice(i + 1, 0, right);
  }

  /**
   * key を、このノードとその子孫から取り除く
   *
   * 葉まで下りて消し、戻る途中で、キーが足りなくなった子を兄弟から借りるか併合して直す。
   * このノード自身はキーが下限より1個少なくなることがあり、そのときの補充は親が行う。
   *
   * @returns key があって取り除いたら true
   */
  remove(key: number): boolean {
    const i = this.lowerBound(key);

    if (this.keyList[i] === key) {
      /**
       * 葉にあれば、i の位置のキーと値を消すだけで済む
       */
      if (this.isLeaf) {
        this.removeFromLeaf(i);
        return true;
      }
      /**
       * 葉以外にあれば、直前のキー（左の子の下で一番大きいキー）を i の位置に移し、
       * 左の子の下からそのキーを消す。左の子のキーが足りなくなったら補う
       */
      const [predecessorKey, predecessorValue] = this.child(i).max();
      this.keyList[i] = predecessorKey;
      this.valueList[i] = predecessorValue;
      this.child(i).remove(predecessorKey);
      this.rebalance(i);
      return true;
    }
    /**
     * 葉まで来ても見つからないので、何もしない
     */
    if (this.isLeaf) {
      return false;
    }
    /**
     * key があるとすれば children[i] の下なので、そこから消す。子のキーが足りなくなったら補う
     */
    const removed = this.child(i).remove(key);
    this.rebalance(i);
    return removed;
  }

  /**
   * キーと値の組を、昇順に並べて返す
   */
  entries(): Array<[number, V]> {
    const result: Array<[number, V]> = [];
    this.collectEntries(result);
    return result;
  }

  /**
   * i 番目の子を返す
   */
  child(i: number): BTreeNode<V> {
    return elementAt(i)(this.childList);
  }

  /**
   * キーと値の組を昇順に、result の末尾へ追加していく
   *
   * 子の結果を配列で受け取って展開すると、キーが多いときに引数の上限を超えるので、
   * 1つの配列に直接追加する。
   */
  private collectEntries(result: Array<[number, V]>): void {
    for (const [i, key] of this.keyList.entries()) {
      if (!this.isLeaf) {
        this.child(i).collectEntries(result);
      }
      result.push([key, elementAt(i)(this.valueList)]);
    }
    if (!this.isLeaf) {
      this.child(this.keyList.length).collectEntries(result);
    }
  }

  /**
   * key 以上のキーが初めて現れる位置を、二分探索で返す
   */
  private lowerBound(key: number): number {
    let lo = 0;
    let hi = this.keyList.length;

    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      /**
       * lo <= mid < hi <= keyList.length なので、keyList[mid] は必ずある
       */
      if ((this.keyList[mid] as number) < key) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo;
  }

  /**
   * i 番目のキーと値の組を返す
   */
  private entryAt(i: number): [number, V] {
    return [elementAt(i)(this.keyList), elementAt(i)(this.valueList)];
  }

  /**
   * 葉の i 番目のキーと値を消す
   */
  private removeFromLeaf(i: number): void {
    this.keyList.splice(i, 1);
    this.valueList.splice(i, 1);
  }

  /**
   * children[i] のキーが下限を下回っていたら、兄弟から借りるか併合して直す
   *
   * 左の兄弟から借りる → 右の兄弟から借りる → 左の兄弟と併合する → 右の兄弟と併合する、の順に試す。
   */
  private rebalance(i: number): void {
    if (!this.child(i).isUnderflow) {
      return;
    }
    if (i > 0 && this.child(i - 1).canLend) {
      this.borrowFromLeft(i);
      return;
    }
    if (i < this.keyList.length && this.child(i + 1).canLend) {
      this.borrowFromRight(i);
      return;
    }
    if (i > 0) {
      this.mergeChildren(i - 1);
      return;
    }
    this.mergeChildren(i);
  }

  /**
   * 左の兄弟 children[i - 1] から、親を経由してキーを1つ children[i] に移す
   */
  private borrowFromLeft(i: number): void {
    const target = this.child(i);
    const left = this.child(i - 1);
    const [parentKey, parentValue] = this.entryAt(i - 1);
    const [leftKey, leftValue] = left.entryAt(left.keyList.length - 1);

    target.keyList.unshift(parentKey);
    target.valueList.unshift(parentValue);
    this.keyList[i - 1] = leftKey;
    this.valueList[i - 1] = leftValue;
    left.keyList.pop();
    left.valueList.pop();
    if (!left.isLeaf) {
      target.childList.unshift(...left.childList.splice(-1));
    }
  }

  /**
   * 右の兄弟 children[i + 1] から、親を経由してキーを1つ children[i] に移す
   */
  private borrowFromRight(i: number): void {
    const target = this.child(i);
    const right = this.child(i + 1);
    const [parentKey, parentValue] = this.entryAt(i);
    const [rightKey, rightValue] = right.entryAt(0);

    target.keyList.push(parentKey);
    target.valueList.push(parentValue);
    this.keyList[i] = rightKey;
    this.valueList[i] = rightValue;
    right.keyList.shift();
    right.valueList.shift();
    if (!right.isLeaf) {
      target.childList.push(...right.childList.splice(0, 1));
    }
  }

  /**
   * children[i] と children[i + 1] を、間の keys[i] を挟んで1つのノードにする
   */
  private mergeChildren(i: number): void {
    const left = this.child(i);
    const right = this.child(i + 1);

    left.keyList.push(...this.keyList.splice(i, 1), ...right.keyList);
    left.valueList.push(...this.valueList.splice(i, 1), ...right.valueList);
    left.childList.push(...right.childList);
    this.childList.splice(i + 1, 1);
  }

  /**
   * このノードの下で一番大きいキーと値
   */
  private max(): [number, V] {
    return this.isLeaf
      ? this.entryAt(this.keyList.length - 1)
      : this.child(this.keyList.length).max();
  }
}
