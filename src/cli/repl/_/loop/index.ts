import type { Step } from "@cli/repl";
import { attempt } from "../attempt";
import { show } from "../show";

/**
 * 入力を1行読んで実行し、実行後の状態で次の行を待つ
 * 入力が終わるか exit が来たら止まる
 */
export const loop = async <S>(
  lines: AsyncIterator<string>,
  state: S,
  step: Step<S>,
  prompt: () => void,
): Promise<void> => {
  const next = await lines.next();
  if (next.done || next.value.trim() === "exit") {
    return;
  }

  const outcome = attempt(step, next.value)(state);
  show(outcome);
  prompt();
  return loop(lines, outcome.state, step, prompt);
};
