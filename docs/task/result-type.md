# 失敗を Result 型で表す

入力の誤りを例外ではなく値として返し、失敗する可能性を関数の型に表す。

## やること

- `src/util` に `Result` 型（`ok` / `err`）を追加する
- `BTreeRootMinimumDegreeMethod.init` と `BTreeRootMethod.init` が、例外を投げずに `Result` を返すようにする
- CLI で `Result` を受け取り、エラーのときはメッセージを表示する
- `elementAt`（木が壊れているときの失敗）を例外のまま残すか決める

## 完了条件

- 不正な最小次数を渡しても例外が投げられず、エラーの値が返る
- 今あるテストが通る
