---
name: code-classification
description: src/dop・src/cli・src/util で型や関数を書く・置く・見直すときに、それが data・calculation・action のどれか、workflow で組み立てるべきか、workflow の中なら state・step・helper のどれかを判断する。src/oop では分類の見方（どれが action か）だけに使い、構成や名前は変えない。置き場所や名前の細かい規約は code-convention スキルと docs/convention.md を合わせて使う
---

# コードの分類を判断する

このリポジトリは、データ指向でアーキテクトする。
コードは2つの独立した軸で分類し、ディレクトリは「副作用の軸」を先にして組む。

## 当てはめる範囲

| 範囲 | 分類の見方（軸1: どれが data・calculation・action か） | 構成の規約（ディレクトリ、workflow、名前） |
| --- | --- | --- |
| src/dop、src/cli、src/util | 使う | 当てはめる |
| src/oop | 使ってよい（どれが action かを見極めるためだけ） | 当てはめない |

src/oop は、同じ B-tree をオブジェクト指向で書いて比べるための実装なので、クラスにデータと振る舞いをまとめる形のままにする。
分類の見方で「insert や search が action になる」と分かっても、データと関数に分けたり、`calculation/` や `workflow/` に移したりしない。

## 2つの軸

- 軸1（副作用）: data・calculation・action（『Grokking Simplicity』の分け方）
- 軸2（組み立て方）: ふつうの関数か、workflow か（『Domain Modeling Made Functional』のワークフロー）

データとコードを分ける考え方は、データ指向プログラミング（Sharvit）と同じ方向を向いている。

## 軸1: data・calculation・action

| 分類 | 定義 | 判断のしかた |
| --- | --- | --- |
| data | ただのデータ（型、定数、値） | 振る舞いを持たない |
| calculation | 同じ入力なら必ず同じ出力を返し、外に影響しない関数 | 呼ぶタイミングや回数を変えても結果が変わらないか |
| action | 外に影響する、または外の変わりうるものを読む関数 | 呼ぶタイミングや回数で結果か外の状態が変わるか |

### 判断の決まり

- 入力と出力の型が同じかどうかは、分類に関係しない（`Parts → boolean` も calculation）
- action を呼ぶ関数は、それ自体も action になる（action は呼び出し元へ広がる）
- 関数の中だけで閉じた書き換え（ローカル変数、自分で作った配列への push）は、外から見えないので calculation のまま
- 引数で受け取ったものや、外と共有しているものを書き換える・読むと action になる
- 例外を投げても、同じ入力なら必ず同じ例外になるなら calculation
- 関数を引数で受け取る関数は、渡される関数によって分類が変わる。calculation だけを渡す前提なら calculation

## 軸2: workflow

workflow は「状態を定義し、状態を移す段階をつないで組み立てる」書き方。
分岐の多い処理だけに使い、ほかはふつうの関数で書く。

- workflow は calculation にも action にもなる。中の段階がすべて calculation なら calculation、1つでも action があれば action
- action は入口と出口に寄せ、真ん中の段階はできるだけ calculation にする

### workflow の中身

| 種類 | 中身 | 決まり |
| --- | --- | --- |
| state | 途中の状態（data） | 過去形の名前。状態ごとに型を定義する。union にまとめた名前は、すべての状態をまとめた `Union` だけにする。`kind` の値は型名と同じ |
| state-machine | 段階の型（設計） | どの状態から、何を使って、どの状態へ移るかを型だけで書く |
| step | 状態を次の状態へ移す関数（実装） | ワークフローから直接つなぐ。state-machine の型を型注釈で付ける。最初の段階（`locateKey`）を除き、入力は `State.Union` で、受け取れない状態はまず `if` で例外にし（early throw）、その後に処理を書く。名前は、その状態のときに何をするかを表す具体的な動詞（例: `locateKey`、`checkUnderflow`） |
| helper | step を助ける、状態を扱う関数 | 段階ではないもの。名前に `to` を付けない |

- 状態の型を1つも扱わない関数は、step や helper ではなく、ふつうの calculation（または action）として workflow の外に置く
- 依存の向きは「ワークフロー → step → helper → calculation」の1方向。calculation から helper や step は呼ばない（呼んだら状態を扱うことになり、分類が変わる）

## ディレクトリ（副作用の軸を先にする）

```
<モジュール>/
├── data/
├── calculation/                 （モジュールの直下は、今のコードではまだ method/ という名前）
│   └── <操作>/
│       ├── index.ts             操作そのもの
│       ├── calculation/         この操作の中でだけ使う calculation
│       └── workflow/            この操作の組み立て方（必要なときだけ）
│           ├── state/
│           ├── state-machine/
│           ├── step/
│           └── helper/
└── action/                      副作用のある関数（必要なときだけ）
```

workflow は、calculation の中にも action の中にも置ける（例: `action/<操作>/workflow/`）。
置く階層（入れ子にするか、共通の親に置くか）は、docs/convention.md の「3. 関数の置き場所」に従う。

## 例

### よくあるもの

| 対象 | 分類 | 理由 |
| --- | --- | --- |
| `Key`、`BTreeNode`、`HELP` | data | 振る舞いを持たない |
| `compare(a, b)` | calculation | 同じ入力なら同じ結果で、外に影響しない |
| `searchNode(key)(node)` | calculation | 木を読むだけで、木は変わらない（不変） |
| `insert(key, value)(tree)` | calculation | 新しい木を返すだけで、元の木は変えない |
| `runMain(main)` | action | 画面に出し、終了コードを書き換える |
| `repl(...)` | action | 標準入力を読み、画面に出す |

### 判断が分かれやすいもの

| 対象 | 分類 | 理由 |
| --- | --- | --- |
| `parseOptions()`（コマンドライン引数を読むだけ） | action | 書き換えなくても、外の変わりうるもの（`process.argv`）を読むと、呼ぶ環境で結果が変わる |
| `random(seed)` が返す関数（テスト用の乱数） | action | 返された関数は、閉じ込めた変数を書き換えるので、呼ぶたびに結果が変わる。`random(seed)` 自体を呼んで新しい関数を作るところは、同じ seed なら同じものを作るので calculation |
| oop 版の `tree.search(key)` | action | 自分自身は書き換えないが、書き換わりうる木（`this`）を読むので、いつ呼ぶかで結果が変わる。dop 版の `search(key)(tree)` は、不変の木を引数で受け取るので calculation |
| oop 版の `lowerBound`（中で `let lo` を書き換えるループ） | calculation | 書き換えは関数の中で閉じていて、外から見えない |
| `elementAt(i)(list)`（範囲外で例外を投げる） | calculation | 同じ入力なら必ず同じ例外になる |
| `Workflow.Step.removeFromChild(t, removeNode)(state)`（関数を受け取る） | calculation | 受け取る `removeNode` が calculation なので。action を渡すなら、この関数も action になる |
| `Calculation.isUnderflow(t)(parts)`（`Parts → boolean`） | calculation | 型が変わることは、分類に関係しない |
| calculation の中に、確認用の `console.log` を1行足す | action | 画面に出すので、その1行で関数全体が action になる。確認が済んだら消す |
| `() => HELP`（定数を返すだけの関数） | calculation | data そのものは `HELP`。それを返す関数は calculation |
| dop 版の `main.ts` の `execute` | calculation | CLI の中にあっても、コマンドと木から次の木と文字列を返すだけなら calculation。画面に出すのは呼び出し元（repl） |

### workflow の判断

| 対象 | 判断 | 理由 |
| --- | --- | --- |
| `removeNode` | calculation の workflow | 分岐が多いので workflow で組み立てる。段階はすべて calculation |
| `insertNode` | 今はふつうの calculation | 分岐が多いので、workflow にする候補 |
| CLI の入力ループ（読む → コマンドにした → 次の木にした → 画面に出した） | action の workflow（候補） | 入口と出口が action で、真ん中が calculation |
| `locateKey`（key と BTreeNode → KeyLocatedInLeaf \| KeyNotFoundInLeaf \| KeyLocatedInInternal \| KeyDelegatedToChild） | step（最初の段階） | ワークフローの外のデータから、最初の状態を作る |
| `removeFromLeaf`（State.Union → RemovedFromLeaf） | step | 状態を1つ次の状態へ移す段階。KeyLocatedInLeaf 以外の状態なら最初に例外を投げる |
| `removeFromChild`（State.Union → ChildRemoved） | step（再帰） | 子に対してワークフロー全体を最初からもう一度通す再帰も、1つの段階にする |
| `absorbChild`（State.Union → ChildAbsorbed） | step | 子の結果を親に取り込むのも、状態を次の状態へ移すので段階にする |
| `checkUnderflow`（State.Union → RemovedNode） | step（最後の段階） | どの流れも、この1つの段階で終える。下限を下回ったかは、状態を分けず `isUnderflow` で持つ |
| `rebalance`（Parts → Parts、step から呼ばれる） | workflow の外の calculation | 状態の型を扱わない。step から呼ばれても step や helper にはしない |
| 状態の型を返すが、どこからも段階としてつながれていない関数 | helper | step はワークフローから直接つなぐものだけ |

## 迷ったとき

- 分類の決まりと、ほかの規約（置き場所、名前）が食い違うときは、黙ってどちらかを選ばず、利用者に伝えて決めてもらう
- 新しく決まったことは、このスキルか docs/convention.md に反映する
