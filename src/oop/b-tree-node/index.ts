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
   * 満杯の根 oldRoot を新しい根の下で分割し、新しい根を返す（木が1段高くなる）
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
   * キーが上限（2t - 1 個）まで埋まっていれば満杯
   */
  get isFull(): boolean {
    return this.keyList.length === 2 * this.minimumDegree - 1;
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
   * このノードが満杯でないことを前提にする。満杯の子には、下りる前に分割してから入る。
   */
  insertNonFull(key: number, value: V): void {
    let i = this.lowerBound(key);

    if (this.keyList[i] === key) {
      this.valueList[i] = value;
      return;
    }
    if (this.isLeaf) {
      this.keyList.splice(i, 0, key);
      this.valueList.splice(i, 0, value);
      return;
    }

    if (this.child(i).isFull) {
      this.splitChild(i);
      /**
       * 分割で上がってきた真ん中のキーが key と同じなら、値を置き換えて終わる
       */
      if (this.keyList[i] === key) {
        this.valueList[i] = value;
        return;
      }
      /**
       * key が真ん中のキーより大きければ、分割でできた右の子に入る
       */
      if (key > elementAt(i)(this.keyList)) {
        i++;
      }
    }
    this.child(i).insertNonFull(key, value);
  }

  /**
   * 満杯の子 children[i] を左右に分け、真ん中のキーをこのノードの i の位置に上げる
   */
  private splitChild(i: number): void {
    const t = this.minimumDegree;
    const left = this.child(i);
    const right = new BTreeNode<V>(t);
    const [middleKey, middleValue] = left.entryAt(t - 1);

    right.keyList = left.keyList.splice(t);
    right.valueList = left.valueList.splice(t);
    if (!left.isLeaf) {
      right.childList = left.childList.splice(t);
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
   * キーが t - 1 個しかない子には、下りる前に兄弟から借りるか併合して、1個以上の余裕を作る。
   *
   * @returns key があって取り除いたら true
   */
  remove(key: number): boolean {
    const i = this.lowerBound(key);

    if (this.keyList[i] === key) {
      if (this.isLeaf) {
        this.removeFromLeaf(i);
        return true;
      }
      return this.removeFromInternal(i);
    }
    if (this.isLeaf) {
      return false;
    }
    return this.prepareChild(i).remove(key);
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
   * 葉以外の i 番目のキーを消す
   *
   * - 左の子に余裕があれば、直前のキーで置き換えて、左の子からそのキーを消す
   * - 右の子に余裕があれば、直後のキーで置き換えて、右の子からそのキーを消す
   * - どちらにも余裕がなければ、左右の子を併合してから、併合した子から消す
   */
  private removeFromInternal(i: number): boolean {
    const key = elementAt(i)(this.keyList);
    const left = this.child(i);
    const right = this.child(i + 1);

    if (left.canLend) {
      const [predecessorKey, predecessorValue] = left.max();
      this.keyList[i] = predecessorKey;
      this.valueList[i] = predecessorValue;
      return left.remove(predecessorKey);
    }
    if (right.canLend) {
      const [successorKey, successorValue] = right.min();
      this.keyList[i] = successorKey;
      this.valueList[i] = successorValue;
      return right.remove(successorKey);
    }
    this.mergeChildren(i);
    return left.remove(key);
  }

  /**
   * children[i] に下りる前に、キーが t 個以上あるようにして、下りる先の子を返す
   *
   * 併合で子の位置がずれることがあるので、返した子に下りる。
   */
  private prepareChild(i: number): BTreeNode<V> {
    if (this.child(i).canLend) {
      return this.child(i);
    }
    if (i > 0 && this.child(i - 1).canLend) {
      this.borrowFromLeft(i);
      return this.child(i);
    }
    if (i < this.keyList.length && this.child(i + 1).canLend) {
      this.borrowFromRight(i);
      return this.child(i);
    }
    if (i < this.keyList.length) {
      this.mergeChildren(i);
      return this.child(i);
    }
    this.mergeChildren(i - 1);
    return this.child(i - 1);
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

  /**
   * このノードの下で一番小さいキーと値
   */
  private min(): [number, V] {
    return this.isLeaf ? this.entryAt(0) : this.child(0).min();
  }
}
