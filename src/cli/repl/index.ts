import { createInterface } from "node:readline";
import { loop } from "./_";

/**
 * 1行のコマンドを実行した結果
 */
type StepResult<S> = {
  /**
   * コマンドを実行した後の状態
   */
  readonly state: S;
  /**
   * 画面に出す文字列
   * 何も出さないときは空文字
   */
  readonly output: string;
};

/**
 * 1行の入力を状態に対して実行し、次の状態と表示する文字列を返す
 *
 * 入力が正しくないときは例外を投げてよい
 * repl がメッセージを表示して、状態を変えずに続ける
 */
type Step<S> = (line: string) => (state: S) => StepResult<S>;

/**
 * step を実行した結果
 * 失敗したかどうかも持つ
 */
type Outcome<S> = StepResult<S> & {
  /**
   * step が例外を投げたら true
   * そのとき state は実行前のまま
   */
  readonly failed: boolean;
};

/**
 * 対話形式の CLI を動かす
 *
 * banner を表示してから、exit が入力されるか入力が終わるまで、1行ずつ step を実行する
 *
 * @param banner 起動したときに表示する文字列
 * @param initial 最初の状態
 * @param step 1行の入力を実行する関数
 */
export const repl = async <S>({
  banner,
  initial,
  step,
}: {
  banner: string;
  initial: S;
  step: Step<S>;
}): Promise<void> => {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  console.log(banner);
  rl.setPrompt("> ");
  rl.prompt();

  await loop(rl[Symbol.asyncIterator](), initial, step, () => rl.prompt());

  rl.close();
};

export type { Outcome, Step, StepResult };
