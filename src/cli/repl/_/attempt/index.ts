import type { Outcome, Step } from "@cli/repl";
import { toErrorMessage } from "@cli/to-error-message";

/**
 * step を実行する
 * 失敗しても例外を投げず、エラーメッセージを output に入れて返す
 */
export const attempt =
  <S>(step: Step<S>, line: string) =>
  (state: S): Outcome<S> => {
    try {
      return { ...step(line)(state), failed: false };
    } catch (error) {
      return { state, output: toErrorMessage(error), failed: true };
    }
  };
