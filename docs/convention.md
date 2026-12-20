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

- 各ディレクトリの `index.ts` で公開し、使う側はそこから import する
- 型は、ディレクトリ名をパスカルケースにした名前の TS の `namespace` にまとめ、そのディレクトリの `index.ts` に定義する（例: `state/index.ts` の `export namespace State { ... }`、`state-machine/index.ts` の `export namespace StateMachine { ... }`）
- 関数やデータは、ディレクトリ名をパスカルケースにした名前の object（companion object）にまとめ、`as const` を付けて、そのディレクトリの `index.ts` に定義する
  - 例: `step/index.ts` の `export const Step = { locateKey, removeFromLeaf, ... } as const;`
  - 例: `calculation/index.ts` の `export const Calculation = { isUnderflow, rebalance, rightmostLeaf } as const;`
- 関数を1つだけ定義するディレクトリ（例: `locate-key/`、`is-underflow/`、`rebalance/`）は、その `index.ts` に関数を定義し、関数の名前のまま named export する
- 定義は `index.ts` に書く。定義を別のファイルに分けて `index.ts` で export し直すだけにしない。`export * as` も使わない
- 外で使わないものは export し直さない
  - 例: `workflow/` は、`<操作>/index.ts` が使う `Step` と `RemoveNode` の型だけを公開する。型の `namespace` と値の object に同じ名前 `Workflow` を付け、companion にする

    ```ts
    // workflow/index.ts
    import type { StateMachine as _StateMachine } from "./state-machine";
    import { Step } from "./step";

    export namespace Workflow {
      export namespace StateMachine {
        export type RemoveNode = _StateMachine.RemoveNode;
      }
    }
    export const Workflow = { Step } as const;
    ```

  - 型だけの `namespace` は、verbatimModuleSyntax では `export import` で別の `namespace` に入れられない（TS1269）。そのため、使う型だけを別名で宣言し直す
  - import の別名には `_` を付ける（例: `_StateMachine`）
- import の向き（循環を防ぐ）
  - 子を import するのは、親の `index.ts` だけ
  - 子は、祖先の `index.ts`（例: `workflow/`、`remove-node/`）を import しない
  - 子は、兄弟や祖先の兄弟を直接 import する（例: 段階は `State` を `.../workflow/state` から、`StateMachine` を `.../workflow/state-machine` から、`Calculation` を `.../remove-node/calculation` から読み込む）
  - 再帰で使うワークフローの関数は、import せず引数で受け取る（「2. 3つの分類」の再帰を参照）
- モジュールが外に公開する操作（例: `removeNode`）は、そのモジュールのバレルから named export のままにする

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
- 状態は `state/index.ts` の1ファイルにまとめて定義する。1つの状態は1つの型にし、状態の中で union を組まない
- 最初の段階（`locateKey`）を除き、段階の入力の型は、すべての状態をまとめた `State.Union` にする（例: `CheckUnderflow` の入力は `State.Union<V>`）
- 段階は、まず受け取れない状態を `if` で例外にし（early throw）、その後に処理を書く
- switch で書くときは、すべての場合を覆っていても `default` で例外を投げる。段階だけでなく、ワークフロー（`<操作>/index.ts` の `switch (located.kind)` など）でも同じ
  - ただし、early throw の `if` で受け取る状態をすでに絞った後の switch には、`default` を書かない
- どの段階を呼ぶかは、ワークフロー（`<操作>/index.ts`）が `kind` などを見て決める
- 再帰は、子に対してワークフロー全体を最初の段階からもう一度通す段階にし、state-machine の型で表す（例: `RemoveFromChild`）
  - ワークフローの関数を import すると循環するので、引数で受け取る
  - 子の結果を親に取り込むのは、その次の段階にする
- 状態と段階の型は、名前空間を付けて呼ぶ（例: `State.KeyLocatedInLeaf`、`StateMachine.RemoveFromChild`）
  - `state/index.ts` と `state-machine/index.ts` は、型を TS の `namespace`（`export namespace State { ... }`、`export namespace StateMachine { ... }`）で定義する。1つずつの named export にはしない
  - workflow の中の段階は `import type { State } from ".../state"` のように隣のディレクトリから読み込み、workflow の外（`<操作>/index.ts`）は `Workflow.StateMachine.RemoveNode` のように `Workflow` からたどる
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
    └── workflow/                              Step と RemoveNode の型だけを Workflow で公開する
        ├── state/                             すべての状態を index.ts の1ファイルに定義
        ├── state-machine/
        ├── step/
        │   ├── locate-key/  remove-from-leaf/  find-predecessor/
        │   └── remove-from-child/  absorb-child/  check-underflow/
```

## 4. 名前

- 最初の段階も、ほかの段階と同じく、何をするかを表す具体的な動詞にする。ワークフローの外のデータから、最初の状態を作る段階（例: ノードのどこに key があるかを調べる `locateKey`）
- 残りの段階は、その状態のときに何をするか・どうなるかを表す具体的な動詞にする（例: `removeFromLeaf`、`absorbChild`、下限を下回ったか確かめる `checkUnderflow`）
  - `to` + 状態の型名のような、コードの都合を表す名前にしない
- state-machine の型の名前は、段階の名前を大文字で始めたもの（例: `LocateKey`、`AbsorbChild`）
- 段階が受け取る状態の引数の名前は `state` にする（例: `(minimumDegree) => (state) => ...`）。ワークフローの外から来るデータ（`locateKey` が受け取るノードなど）は、そのデータの名前のままにする
- 状態の型は、動作が終わった後の状態として過去形にする（例: `RemovedFromLeaf`、`ChildRemoved`、`RemovedNode`）
- 状態がいくつかに分かれるときは、状態ごとに型を定義する。union にまとめた名前は、すべての状態をまとめた `Union` だけにする
- 結果の違いが、持つデータの形でなく値だけなら、状態を分けずにフィールド（bool など）で持つ（例: `RemovedNode` の `isUnderflow`）
- 状態を見分ける `kind` の値は、その状態の型名と同じ文字列にする（例: `kind: "RemovedNode"`）
- 識別子は英語。日本語で動作を考えてから名前を付ける

## 5. 失敗の扱い

- 失敗は例外で表す。Result 型は使わない
- 木が壊れているなど、正しく使えば起きない失敗は、データに対する操作が投げる例外をそのまま呼び出し元へ伝える
- 入力が正しくないなど、起こりうる失敗も例外で表す（例: 最小次数が2以上の整数でなければ `init` が例外を投げる）

## 6. 引数の順番（カリー化）

- 変わりにくいものを先に、変わりやすいものを後に受け取る
- 順番は「設定と依存（最小次数、外から渡す関数）→ 外から来る入力（消す key など）→ 状態やデータ（最後）」
  - 例: `Workflow.Step.removeFromChild(minimumDegree, removeNode)(state)`、`Workflow.Step.locateKey(key)(node)`
- データを最後にすると、設定と依存だけを先に渡した関数を作って使い回せる（部分適用）。関数を順につなぐときも、そのまま並べられる

## 7. 書き方

- 関数の中で関数を定義しない（その場で渡すコールバックは除く）
- コメントには、そのコード自身のこと（何をするか、どんな状態を作れないか）を書く。この規約の内容（引数の順番、関数の置き場所など）はコメントに書かない
- 定義に時系列があるときは、起きる順に上から下へ定義して、時系列を表す（例: 状態と段階は、ワークフローで起きる順に並べる）
- 時系列のない定義は、その定義が使う定義の近くに置く（例: ワークフロー全体の型 `RemoveNode` は、それを受け取る `RemoveFromChild` のすぐ前）
- フィールドがすべて readonly なら、1つずつ `readonly` を付けず、`Readonly<{ ... }>` で包む
- コメントに句点（。）を使わない。文が続くときは改行する
- 関数の JSDoc には、実行例（`@example`）を付ける
