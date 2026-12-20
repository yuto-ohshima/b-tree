# コードの規約

このリポジトリでコードを書く・動かすときの規約です。
今のところ dop 版の removeNode にだけ当てはめていて、ほかの場所は順に揃えていきます。

## 当てはめる範囲

| 範囲                             | 分類の見方（どれが data・calculation・action か） | この規約（構成、置き場所、名前） |
| -------------------------------- | ------------------------------------------------- | -------------------------------- |
| `src/dop`、`src/cli`、`src/util` | 使う                                              | 当てはめる                       |
| `src/oop`                        | 使ってよい（どれが action かを見極めるためだけ）  | 当てはめない                     |

`src/oop` は、同じ B-tree をオブジェクト指向で書いて比べるための実装なので、クラスにデータと振る舞いをまとめる形のままにします。

data・calculation・action の分類と、workflow（state・step・helper）の判断のしかたは、例を含めて `.claude/skills/code-classification/SKILL.md` にまとめています。
ディレクトリ名は `calculation/`（データに対する操作）と `workflow/helper/`（状態の操作）を使います。
今これに揃っているのは removeNode の中だけで、ほかの場所（`b-tree-node/method/` などのモジュールの直下を含む）はまだ `method/` という名前のままです。

## 1. 公開

- 規約はバレルエクスポートだけ。各ディレクトリの `index.ts` でまとめて公開し、使う側はそこから import する
- 外に出す必要のないものは出さない

## 2. 3つの分類

| 分類               | 置き場所       | 中身                                                     |
| ------------------ | -------------- | -------------------------------------------------------- |
| データ             | `data/`        | 型（ただのデータ）                                       |
| データに対する操作 | `calculation/` | データを受け取り、データを返す関数                       |
| ワークフロー       | `workflow/`    | 分岐の多い振る舞いを、状態の移り変わりとして定義したもの |

### workflow の中身

```
<操作>/
├── index.ts      振る舞いの関数そのもの（workflow の段階をつなぐだけ）
├── calculation/  この振る舞いの中でだけ使う、データに対する操作
└── workflow/
    ├── state/          振る舞いの状態（型）
    ├── state-machine/  段階の型（設計）。どの状態から、何を使って、どの状態へ移るか
    ├── step/           段階の実装。state-machine の型を型注釈で付ける
    └── helper/         状態に対する操作（段階ではないもの）
```

- 振る舞いの関数（例: `removeNode`）は `<操作>/index.ts` に定義する。`workflow/index.ts` には定義しない
- 段階は、まず `state-machine/` に型として定義し（設計）、`step/` でその型を実装する（『Domain Modeling Made Functional』と同じ考え方）
  - 振る舞いの関数そのもの（例: `RemoveNode`）の型も `state-machine/` に置き、`<操作>/index.ts` で型注釈を付ける
- ワークフローをもう一度まわす再帰（子に対して振る舞い全体を呼ぶなど）は、独立した段階にし、state-machine の型で表す
  - 再帰が要らない状態は、その段階をそのまま通して次へ渡すので、戻り値は union になる（例: `ToChildRemoved` は `PlannedLeafRemoval | ChildRemoved | PlannedNoRemoval` を返す）
  - 子の結果を親に取り込むのも、その次の段階にする
- 状態と段階の型は、名前空間を付けて呼ぶ（例: `State.SearchedKey`、`StateMachine.ToRemovedNode`）
  - TS の `namespace` は使わず、バレルで `export type * as State from "./state"` のように公開するか、`import type * as State from ".../state"` で読み込む
- `workflow/` には、データに対する操作を入れない
- ワークフローにするのは、分岐の多い振る舞いだけ。それ以外は `calculation/` のふつうの関数で書く

## 3. 関数の置き場所（判断の手順）

関数を置くたびに、上から順に判断する。

### 3-1. 分類（関数の型だけで決める）

- 引数か戻り値に、ワークフローの状態の型が1つでもある → 状態の操作（`workflow/` の中）
  - ワークフロー（`<操作>/index.ts`）から直接つなぐ段階 → `workflow/step/`
  - それ以外 → `workflow/helper/`
- 状態の型がない → データに対する操作（`workflow/` の外の `calculation/`）

### 3-2. 置く階層（呼び出し元で決める。テストからの呼び出しは数えない）

1. モジュールが外に公開する操作（例: b-tree-node の `emptyNode`、`removeNode`）→ そのモジュールの `calculation/`。呼び出し元の数は問わない
2. 呼び出し元が1つで、分類が同じ → 呼び出し元の中に入れ子で置く（データの操作なら `calculation/`、状態の操作なら `helper/`）
3. 呼び出し元が1つで、分類が違う（データに対する操作を step から呼ぶ）→ その振る舞いのデータ操作の置き場所（`<操作>/calculation/`）
4. 呼び出し元が複数 → 同じ分類の中で、呼び出し元の共通の親（データの操作なら `calculation/`、状態の操作なら `helper/`）

呼び出し元が増えたり減ったりしたら、この手順で置き場所を見直す。

### 例（removeNode）

```
b-tree-node/method/                            （まだ calculation/ に揃えていない）
├── build-node/  to-parts/                     複数から使う（4）
├── empty-node/  search-node/  insert-node/    b-tree-node が公開する操作（1）
└── remove-node/
    ├── index.ts                               removeNode
    ├── calculation/                           データの操作で、step・helper から使う（3）
    │   ├── is-underflow/  rightmost-leaf/
    │   └── rebalance/
    │       └── calculation/                   rebalance だけが使う（2）
    └── workflow/
        ├── state/
        ├── state-machine/
        ├── step/
        │   └── initialize/  to-planned-removal/  to-child-removed/  to-removed-node/  to-checked-node/
```

## 4. 名前

- 最初の段階は `initialize` にする。ワークフローの外のデータから、最初の状態を作る段階（例: key とノードから `SearchedKey` を作る）
- 残りの段階は、A から B へ移すので `to` + 出力の状態の型名にする（例: `toRemovedNode`、`toCheckedNode`）
- state-machine の型の名前は、段階の名前を大文字で始めたもの（例: `Initialize`、`ToRemovedNode`）
- `to` で始めるのは段階だけ。状態に対する操作（helper）には付けない
- 状態の型は、動作が終わった後の状態として過去形にする（例: `SearchedKey`、`RemovedNode`、`CheckedNode`）
- 状態がいくつかに分かれるときは、状態ごとに型を定義して union でまとめる（例: `CheckedNode = BalancedNode | UnderflowedNode`）
- 状態を見分ける `kind` の値は、その状態の型名と同じ文字列にする（例: `kind: "BalancedNode"`）
- 1つの状態で表しきれないときは、状態を分ける。状態が粗いと、型で縛れないドメインの知識が増える
- 前の状態から引き継ぐ値は、次の状態の型にもう一度フィールドとして持たせる（例: `FoundInInternal` は `predecessor` を持つ）
- 識別子は英語。日本語で動作を考えてから名前を付ける

## 5. 失敗の扱い

- 失敗は例外で表す。Result 型は使わない
- 木が壊れているなど、正しく使えば起きない失敗は、データに対する操作が投げる例外をそのまま呼び出し元へ伝える
- 入力が正しくないなど、起こりうる失敗も例外で表す（例: 最小次数が2以上の整数でなければ `init` が例外を投げる）

## 6. 引数の順番（カリー化）

- 変わりにくいものを先に、変わりやすいものを後に受け取る
- 順番は「設定と依存（最小次数、外から渡す関数）→ 外から来る入力（消す key など）→ 状態やデータ（最後）」
  - 例: `toRemovedNode(minimumDegree, removeNode)(searched)`、`initialize(key)(node)`
- データを最後にすると、設定と依存だけを先に渡した関数を作って使い回せる（部分適用）。関数を順につなぐときも、そのまま並べられる

## 7. 書き方

- 関数の中で関数を定義しない（その場で渡すコールバックは除く）
- コメントには、そのコード自身のこと（何をするか、どんな状態を作れないか）を書く。この規約の内容（引数の順番、関数の置き場所など）はコメントに書かない
- 型はファイルの末尾で `export type { ... }` としてまとめて公開する
- コメントに句点（。）を使わない。文が続くときは改行する
- 関数の JSDoc には、実行例（`@example`）を付ける
