import { elementAt } from "@util";

/**
 * 外から読むだけのノード
 *
 * 木の形を確かめたり表示したりするときに使う
 * これを通してノードを書き換えることはできない
 */
type ReadonlyBTreeNode<V> = {
  readonly keys: ReadonlyArray<number>;
  readonly values: ReadonlyArray<V>;
  readonly children: ReadonlyArray<ReadonlyBTreeNode<V>>;
  readonly isLeaf: boolean;
};

/**
 * あふれたノードを2つに分けた結果
 *
 * 分けたノード自身は左半分になり、真ん中のキーと右半分をこれで親に渡す
 */
type Split<V> = {
  /**
   * 真ん中のキー
   * 親に上げる
   */
  readonly middleKey: number;
  /**
   * 真ん中のキーに対応する値
   */
  readonly middleValue: V;
  /**
   * 真ん中より右のキー・値・子を持つノード
   */
  readonly right: BTreeNode<V>;
};

/**
 * ノードとその子孫から消した結果
 */
type Removal = {
  /**
   * key があって取り除いたら true
   */
  readonly removed: boolean;
  /**
   * キーが下限（t - 1 個）を下回ったら true
   * 兄弟を知っている親が直す
   */
  readonly short: boolean;
};

/**
 * B-tree のノード
 *
 * キーと値を昇順に持ち、葉でなければ keys.length + 1 個の子を持つ
 * children[i] の下には、keys[i - 1] より大きく keys[i] より小さいキーが入る
 * 操作はすべて、このノード自身（と子孫）を書き換える
 *
 * BTree の内部でだけ使う
 * 外には ReadonlyBTreeNode として見せる
 * 最小次数は木全体で同じなので、ノードには持たせず、操作のたびに BTree から受け取る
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
   * 子ノード
   * 葉なら空
   */
  private childList: BTreeNode<V>[] = [];

  /**
   * 分かれた根から、真ん中のキーだけを持つ新しい根を作る（木が1段高くなる）
   *
   * @param left 分かれた根（左半分になっている）
   * @param split 分けた結果
   */
  static growRoot<V>(left: BTreeNode<V>, split: Split<V>): BTreeNode<V> {
    const root = new BTreeNode<V>();
    root.keyList = [split.middleKey];
    root.valueList = [split.middleValue];
    root.childList = [left, split.right];
    return root;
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
   * 子ノード
   * 葉なら空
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
  private isOverflow(minimumDegree: number): boolean {
    return this.keyList.length > 2 * minimumDegree - 1;
  }

  /**
   * キーが下限（t - 1 個）を下回っていれば、足りない
   */
  private isUnderflow(minimumDegree: number): boolean {
    return this.keyList.length < minimumDegree - 1;
  }

  /**
   * キーが t 個以上あれば、1個減っても下限（t - 1 個）を割らない
   */
  private canLend(minimumDegree: number): boolean {
    return this.keyList.length >= minimumDegree;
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
   * key と value を、このノードとその子孫に入れる
   * key がすでにあれば値を置き換える
   *
   * 葉まで下りて入れ、戻る途中で、子が分かれていたら取り込む
   * 入れた結果このノードがあふれたら、自分を左半分にして、真ん中のキーと右半分を返す
   * （取り込むのは親の責務）
   * あふれたままにはしない
   *
   * @param minimumDegree 最小次数 t
   *
   * @returns 自分を分けたときは分けた結果、分けなかったときは undefined
   */
  insert(key: number, value: V, minimumDegree: number): Split<V> | undefined {
    const i = this.lowerBound(key);

    /**
     * key がすでにあるので、値だけを置き換える（キーの数は変わらないので、あふれない）
     */
    if (this.keyList[i] === key) {
      this.valueList[i] = value;
      return undefined;
    }

    if (this.isLeaf) {
      /**
       * 葉なので、i の位置にキーと値を差し込む
       */
      this.keyList.splice(i, 0, key);
      this.valueList.splice(i, 0, value);
    } else {
      /**
       * children[i] に入れ、子が分かれたら取り込む
       */
      const split = this.child(i).insert(key, value, minimumDegree);
      if (split !== undefined) {
        this.absorbSplit(i, split);
      }
    }

    /**
     * あふれたら、自分を2つに分けて親に返す
     */
    return this.isOverflow(minimumDegree) ? this.split() : undefined;
  }

  /**
   * key を、このノードとその子孫から取り除く
   *
   * 葉まで下りて消し、戻る途中で、キーが足りなくなった子を兄弟から借りるか併合して直す
   * このノード自身のキーが足りなくなったら short で知らせる（直すのは親の責務）
   *
   * @param minimumDegree 最小次数 t
   */
  remove(key: number, minimumDegree: number): Removal {
    const i = this.lowerBound(key);

    if (this.keyList[i] === key) {
      if (this.isLeaf) {
        /**
         * 葉にあれば、i の位置のキーと値を消すだけで済む
         */
        this.removeFromLeaf(i);
      } else {
        /**
         * 葉以外にあれば、直前のキー（左の子の下で一番大きいキー）を i の位置に移し、
         * 左の子の下からそのキーを消す
         */
        const [predecessorKey, predecessorValue] = this.child(i).max();
        this.keyList[i] = predecessorKey;
        this.valueList[i] = predecessorValue;
        this.removeFromChild(i, predecessorKey, minimumDegree);
      }
      return { removed: true, short: this.isUnderflow(minimumDegree) };
    }
    /**
     * 葉まで来ても見つからないので、何もしない
     */
    if (this.isLeaf) {
      return { removed: false, short: false };
    }
    /**
     * key があるとすれば children[i] の下なので、そこから消す
     */
    const { removed } = this.removeFromChild(i, key, minimumDegree);
    return { removed, short: this.isUnderflow(minimumDegree) };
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
   * 1つの配列に直接追加する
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
   * あふれた自分を、真ん中のキーで分ける
   * 自分は左半分になり、真ん中のキーと右半分を返す
   */
  private split(): Split<V> {
    const mid = Math.floor(this.keyList.length / 2);
    const [middleKey, middleValue] = this.entryAt(mid);
    const right = new BTreeNode<V>();

    right.keyList = this.keyList.splice(mid + 1);
    right.valueList = this.valueList.splice(mid + 1);
    if (!this.isLeaf) {
      right.childList = this.childList.splice(mid + 1);
    }
    /**
     * 自分には真ん中のキーまでが残っているので、真ん中のキーを取り除く
     */
    this.keyList.pop();
    this.valueList.pop();

    return { middleKey, middleValue, right };
  }

  /**
   * children[i] が分かれた結果を取り込む
   * 真ん中のキーを i の位置に上げ、右半分を i + 1 番目の子にする
   */
  private absorbSplit(i: number, split: Split<V>): void {
    this.keyList.splice(i, 0, split.middleKey);
    this.valueList.splice(i, 0, split.middleValue);
    this.childList.splice(i + 1, 0, split.right);
  }

  /**
   * children[i] から key を消し、子のキーが足りなくなったら直す
   */
  private removeFromChild(
    i: number,
    key: number,
    minimumDegree: number,
  ): Removal {
    const removal = this.child(i).remove(key, minimumDegree);
    if (removal.short) {
      this.rebalance(i, minimumDegree);
    }
    return removal;
  }

  /**
   * 葉の i 番目のキーと値を消す
   */
  private removeFromLeaf(i: number): void {
    this.keyList.splice(i, 1);
    this.valueList.splice(i, 1);
  }

  /**
   * キーが下限を下回った children[i] を、兄弟から借りるか併合して直す
   *
   * children[i] が足りなくなっているときにだけ呼ぶ
   * 左の兄弟から借りる → 右の兄弟から借りる → 左の兄弟と併合する → 右の兄弟と併合する、の順に試す
   */
  private rebalance(i: number, minimumDegree: number): void {
    if (i > 0 && this.child(i - 1).canLend(minimumDegree)) {
      this.borrowFromLeft(i);
      return;
    }
    if (i < this.keyList.length && this.child(i + 1).canLend(minimumDegree)) {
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

export type { ReadonlyBTreeNode, Removal, Split };
