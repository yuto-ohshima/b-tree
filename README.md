## BTree

TypeScript で実装した B-tree です。キーは整数で、検索・挿入・削除ができます。

木は書き換えず、操作のたびに新しい木を返します。

## セットアップ

[mise](https://mise.jdx.dev/) で Node と pnpm のバージョンを固定しています（`mise.toml`）。

```sh
mise install   # Node 26.5.0 と pnpm 11.12.0 を入れる
pnpm install   # 依存パッケージを入れる
```

## チュートリアル: CLI で B-tree を動かす

CLI は実装ごとに分かれています。

```sh
pnpm start:dop        # dop 版（src/dop-with-ddd）を、最小次数 t = 2 で起動
pnpm start:oop        # oop 版（src/oop）を、最小次数 t = 2 で起動
pnpm start:dop -t 3   # 最小次数を指定して起動（--degree 3 でも可。oop 版も同じ）
```

コマンドはどちらも同じです。ただし、ノードを分割するタイミングが違うため、同じ操作をしても木の形が変わることがあります。dop 版は葉まで下りてから、あふれたノードを分割します。oop 版は、下りる前に満杯のノードを分割します。以下の例は dop 版のものです。

最小次数 t は、ノードが持てるキーの数を決めます。根以外のノードは、キーを t - 1 個以上 2t - 1 個以下持ちます。

t = 2 で 1〜5 を入れてから消していくと、ノードが分割される様子と、兄弟からキーを借りる様子を見られます。

```
> insert 1 one
1 に one を入れました
> insert 2 two
2 に two を入れました
> insert 3 three
3 に three を入れました
> print
[1, 2, 3]
> insert 4 four
4 に four を入れました
> print
[3]
  [1, 2]
  [4]
> insert 5 five
5 に five を入れました
> search 4
four
> remove 2
2 を取り除きました
> print
[3]
  [1]
  [4, 5]
> remove 1
1 を取り除きました
> print
[4]
  [3]
  [5]
```

- 4 を入れると、葉のキーが上限（2t - 1 = 3 個）を超えます。そこで真ん中の 3 を親に上げ、葉を2つに分けます。根が分かれたので、木が1段高くなります。
- 2 を消しても、左の葉には 1 が残ります。下限（t - 1 = 1 個）を下回らないので、ほかは変わりません。
- 1 を消すと、左の葉が空になり、下限を下回ります。そこで、親の 3 を左の葉に下ろし、右の兄弟の先頭の 4 を親に上げます（右の兄弟から1個借りる）。

| コマンド               | 動作                                                   |
| ---------------------- | ------------------------------------------------------ |
| `insert <key> <value>` | key と value を入れる。同じ key があれば値を置き換える |
| `remove <key>`         | key を取り除く                                         |
| `search <key>`         | key に対応する値を表示する                             |
| `print`                | 木の形を、深さに応じて字下げして表示する               |
| `help`                 | コマンドの一覧を表示する                               |
| `exit`                 | 終了する                                               |

## コードから使う

`BTreeRootMethod` の関数は、最後に木を受け取ります（data-last）。そのため、操作を並べて順に適用できます。

```ts
import { BTreeRootMethod } from "@dop-with-ddd/domain";

const tree = [
  BTreeRootMethod.insert(10, "ten"),
  BTreeRootMethod.insert(20, "twenty"),
  BTreeRootMethod.remove(10),
].reduce(
  (acc, op) => op(acc),
  BTreeRootMethod.init<string>({ minimumDegree: 2 }),
);

BTreeRootMethod.search(20)(tree); // "twenty"
BTreeRootMethod.search(10)(tree); // undefined
```

| 関数                         | 動作                                                      |
| ---------------------------- | --------------------------------------------------------- |
| `init<V>({ minimumDegree })` | 空の木を作る。最小次数が2以上の整数でなければ例外を投げる |
| `insert(key, value)(tree)`   | key と value を入れた新しい木を返す                       |
| `remove(key)(tree)`          | key を取り除いた新しい木を返す                            |
| `search(key)(tree)`          | key に対応する値を返す。なければ `undefined`              |

## 開発用のコマンド

| コマンド         | 動作                           |
| ---------------- | ------------------------------ |
| `pnpm test`      | テストを監視モードで実行する   |
| `pnpm test:run`  | テストを1回だけ実行する        |
| `pnpm typecheck` | 型チェックをする               |
| `pnpm lint`      | Biome で lint と整形を確かめる |
| `pnpm lint:fix`  | Biome で直せるものを直す       |

## ディレクトリ構成

```
src/
├── dop-with-ddd/    データ指向プログラミング + DDD で書いた実装
│   ├── main.ts      CLI（pnpm start:dop）
│   ├── domain/
│   │   ├── base-data/   キー・最小次数など、値の型と関数
│   │   ├── base-object/ ノード（BTreeNode）と、ノードに対する操作
│   │   └── entity/      木全体（BTreeRoot）と、利用者向けの操作
│   └── test/        テスト用のツール（B-tree の条件を確かめる check など）
├── oop/             オブジェクト指向で書いた実装
│   ├── main.ts      CLI（pnpm start:oop）
│   ├── b-tree/      木全体（BTree クラス）と、利用者向けの操作
│   ├── b-tree-node/ ノード（BTreeNode クラス）と、ノードに対する操作
│   └── test/        テスト用のツール（B-tree の条件を確かめる check など）
└── util/            配列の要素を安全に取り出す elementAt など（両方の実装で共通）
```

- 実装はパラダイムごとにディレクトリを分けています。テストも、それぞれのディレクトリの中に置きます。
- テストは、テスト対象と同じディレクトリに `index.test.ts` として置いています。
- `_/` の下は、その親のディレクトリだけが使う内部用の関数です。
- import は、配下と並列のディレクトリなら相対パス、それより遠いものは `@dop-with-ddd/...` / `@oop/...` / `@util` の別名で書きます。

## 実装の方針

挿入と削除は、再帰で葉まで下りてから、戻りながら直します。

- 挿入: 子のキーが上限を超えたら、親が子を2つに分け、真ん中のキーを自分に上げます。根が分かれたら、木が1段高くなります。
- 削除: 子のキーが下限を下回ったら、親が兄弟から1個借りるか、兄弟と併合します。根が空になったら、木が1段低くなります。

下りる前に分割・補充して、1回下りるだけで済ませる方式もあります。この実装は、宣言的に書くために、戻りながら直す方式を選んでいます。
