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
    ├── state/    振る舞いの状態（型）
    ├── step/     状態を移す段階（ワークフローから直接つなぐもの）
    └── helper/   状態に対する操作（段階ではないもの）
```

- 振る舞いの関数（例: `removeNode`）は `<操作>/index.ts` に定義する。`workflow/index.ts` には定義しない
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
        ├── step/
        │   ├── to-searched-key/  to-checked-node/
        │   └── to-removed-node/
        │       └── helper/absorb-child/       toRemovedNode だけが使う状態の操作（2）
        └── helper/broken-tree-from/           複数の状態の操作から使う（4）
```

## 4. 名前

- 段階（`workflow/step/`）は、A から B へ移すので `to` + 出力の状態の型名にする（例: `toSearchedKey`、`toCheckedNode`）
- `to` で始めるのは段階だけ。状態に対する操作には付けない（例: `brokenTreeFrom`、`absorbChild`）
- 状態の型は、動作が終わった後の状態として過去形にする（例: `SearchedKey`、`RemovedNode`、`CheckedNode`）
- 状態がいくつかに分かれるときは、状態ごとに型を定義して union でまとめる（例: `CheckedNode = BalancedNode | UnderflowedNode`）
- 識別子は英語。日本語で動作を考えてから名前を付ける

## 5. 失敗の扱い

- ワークフローの失敗は、例外ではなく Result（`@praha/byethrow`）の値で返す
- データに対する操作が投げる例外は、それを使う段階で Result にする

## 6. 書き方

- 関数の中で関数を定義しない（その場で渡すコールバックは除く）
- 型はファイルの末尾で `export type { ... }` としてまとめて公開する
- コメントに句点（。）を使わない。文が続くときは改行する
- 関数の JSDoc には、実行例（`@example`）を付ける
