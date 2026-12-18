import { elementAt } from "@util";

/**
 * B-tree のノード
 *
 * キーと値を昇順に持ち、葉でなければ keys.length + 1 個の子を持つ。
 * children[i] の下には、keys[i - 1] より大きく keys[i] より小さいキーが入る。
 * 操作はすべて、このノード自身（と子孫）を書き換える。
 */
export class BTreeNode<V> {
  /**
   * 昇順に並んだキー
   */
  keys: number[] = [];
  /**
   * keys[i] に対応する値
   */
  values: V[] = [];
  /**
   * 子ノード。葉なら空
   */
  children: BTreeNode<V>[] = [];

  /**
   * @param minimumDegree 最小次数 t。キーの数は t - 1 〜 2t - 1 個（根だけ 0 個から）
   */
  constructor(private readonly minimumDegree: number) {}

  /**
   * 子を持たなければ葉
   */
  get isLeaf(): boolean {
    return this.children.length === 0;
  }

  /**
   * キーが上限（2t - 1 個）まで埋まっていれば満杯
   */
  get isFull(): boolean {
    return this.keys.length === 2 * this.minimumDegree - 1;
  }

  /**
   * キーが t 個以上あれば、1個減っても下限（t - 1 個）を割らない
   */
  private get canLend(): boolean {
    return this.keys.length >= this.minimumDegree;
  }

  /**
   * key に対応する値を、このノードとその子孫から探す
   *
   * @returns 見つからなければ undefined
   */
  search(key: number): V | undefined {
    const i = this.lowerBound(key);

    if (this.keys[i] === key) {
      return this.values[i];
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

    if (this.keys[i] === key) {
      this.values[i] = value;
      return;
    }
    if (this.isLeaf) {
      this.keys.splice(i, 0, key);
      this.values.splice(i, 0, value);
      return;
    }

    if (this.child(i).isFull) {
      this.splitChild(i);
      /**
       * 分割で上がってきた真ん中のキーが key と同じなら、値を置き換えて終わる
       */
      if (this.keys[i] === key) {
        this.values[i] = value;
        return;
      }
      /**
       * key が真ん中のキーより大きければ、分割でできた右の子に入る
       */
      if (key > elementAt(i)(this.keys)) {
        i++;
      }
    }
    this.child(i).insertNonFull(key, value);
  }

  /**
   * 満杯の子 children[i] を左右に分け、真ん中のキーをこのノードの i の位置に上げる
   */
  splitChild(i: number): void {
    const t = this.minimumDegree;
    const left = this.child(i);
    const right = new BTreeNode<V>(t);
    const [middleKey, middleValue] = left.entryAt(t - 1);

    right.keys = left.keys.splice(t);
    right.values = left.values.splice(t);
    if (!left.isLeaf) {
      right.children = left.children.splice(t);
    }
    /**
     * left には真ん中のキーまでが残っているので、真ん中のキーを取り除く
     */
    left.keys.pop();
    left.values.pop();

    this.keys.splice(i, 0, middleKey);
    this.values.splice(i, 0, middleValue);
    this.children.splice(i + 1, 0, right);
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

    if (this.keys[i] === key) {
      return this.isLeaf ? this.removeFromLeaf(i) : this.removeFromInternal(i);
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

    for (const [i, key] of this.keys.entries()) {
      if (!this.isLeaf) {
        result.push(...this.child(i).entries());
      }
      result.push([key, elementAt(i)(this.values)]);
    }
    if (!this.isLeaf) {
      result.push(...this.child(this.keys.length).entries());
    }
    return result;
  }

  /**
   * i 番目の子を返す
   */
  child(i: number): BTreeNode<V> {
    return elementAt(i)(this.children);
  }

  /**
   * key 以上のキーが初めて現れる位置を、二分探索で返す
   */
  private lowerBound(key: number): number {
    let lo = 0;
    let hi = this.keys.length;

    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (elementAt(mid)(this.keys) < key) {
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
    return [elementAt(i)(this.keys), elementAt(i)(this.values)];
  }

  /**
   * 葉の i 番目のキーと値を消す
   */
  private removeFromLeaf(i: number): true {
    this.keys.splice(i, 1);
    this.values.splice(i, 1);
    return true;
  }

  /**
   * 葉以外の i 番目のキーを消す
   *
   * - 左の子に余裕があれば、直前のキーで置き換えて、左の子からそのキーを消す
   * - 右の子に余裕があれば、直後のキーで置き換えて、右の子からそのキーを消す
   * - どちらにも余裕がなければ、左右の子を併合してから、併合した子から消す
   */
  private removeFromInternal(i: number): boolean {
    const key = elementAt(i)(this.keys);
    const left = this.child(i);
    const right = this.child(i + 1);

    if (left.canLend) {
      const [predecessorKey, predecessorValue] = left.max();
      this.keys[i] = predecessorKey;
      this.values[i] = predecessorValue;
      return left.remove(predecessorKey);
    }
    if (right.canLend) {
      const [successorKey, successorValue] = right.min();
      this.keys[i] = successorKey;
      this.values[i] = successorValue;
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
    if (i < this.keys.length && this.child(i + 1).canLend) {
      this.borrowFromRight(i);
      return this.child(i);
    }
    if (i < this.keys.length) {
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
    const [leftKey, leftValue] = left.entryAt(left.keys.length - 1);

    target.keys.unshift(parentKey);
    target.values.unshift(parentValue);
    this.keys[i - 1] = leftKey;
    this.values[i - 1] = leftValue;
    left.keys.pop();
    left.values.pop();
    if (!left.isLeaf) {
      target.children.unshift(...left.children.splice(-1));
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

    target.keys.push(parentKey);
    target.values.push(parentValue);
    this.keys[i] = rightKey;
    this.values[i] = rightValue;
    right.keys.shift();
    right.values.shift();
    if (!right.isLeaf) {
      target.children.push(...right.children.splice(0, 1));
    }
  }

  /**
   * children[i] と children[i + 1] を、間の keys[i] を挟んで1つのノードにする
   */
  private mergeChildren(i: number): void {
    const left = this.child(i);
    const right = this.child(i + 1);

    left.keys.push(...this.keys.splice(i, 1), ...right.keys);
    left.values.push(...this.values.splice(i, 1), ...right.values);
    left.children.push(...right.children);
    this.children.splice(i + 1, 1);
  }

  /**
   * このノードの下で一番大きいキーと値
   */
  private max(): [number, V] {
    return this.isLeaf
      ? this.entryAt(this.keys.length - 1)
      : this.child(this.keys.length).max();
  }

  /**
   * このノードの下で一番小さいキーと値
   */
  private min(): [number, V] {
    return this.isLeaf ? this.entryAt(0) : this.child(0).min();
  }
}
