---
name: code-convention
description: src/dop・src/cli・src/util で関数や型を追加・移動・改名するとき、またディレクトリ構成を変えるときに、必ず最初に読む。docs/convention.md の規約（data・calculation・workflow の分類、関数の置き場所を決める手順、名前の付け方）に従って判断する。src/oop には当てはめない
---

# コードの規約に従う

コードを書く・動かす前に、docs/convention.md を読む。
この規約は src/dop・src/cli・src/util に当てはめる。src/oop はオブジェクト指向の比較用の実装なので、構成や名前の規約は当てはめない。
data・calculation・action の分類と、workflow（state・step・helper）の判断は、code-classification スキルに従う。

## 進め方

0. 変更する型や関数ごとに、code-classification スキルで分類を決める
1. 変更する関数ごとに、docs/convention.md の「3. 関数の置き場所（判断の手順）」を上から順に当てはめ、置き場所を決める
   - 分類（3-1）は関数の型だけで決める
   - 階層（3-2）は呼び出し元で決める。テストからの呼び出しは数えない
2. 名前は「4. 名前」に合わせる。workflow/step の段階は、その状態のときに何をするかを表す具体的な動詞にする
3. 1つの指示を当てはめるときも、規約の全体と食い違わないかを確かめる。食い違うときは、黙ってどちらかを選ばず、利用者に伝えて決めてもらう
4. 動かした後は、型チェック・Biome・テストに加えて、置き場所が規約どおりかを確かめる

## 規約を変えたとき

利用者と新しく決めたことは、docs/convention.md に反映する。
