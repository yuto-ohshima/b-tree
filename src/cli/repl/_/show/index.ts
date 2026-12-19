import type { Outcome } from "@cli/repl";

/**
 * 実行した結果を画面に出す
 * 失敗したときは標準エラー出力に出す
 */
export const show = <S>(outcome: Outcome<S>): void => {
  if (outcome.output === "") {
    return;
  }
  if (outcome.failed) {
    console.error(outcome.output);
    return;
  }
  console.log(outcome.output);
};
