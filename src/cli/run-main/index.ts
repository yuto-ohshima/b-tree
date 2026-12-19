import { toErrorMessage } from "../to-error-message";

/**
 * main を実行する
 * 例外が投げられたら、メッセージを表示して終了コードを 1 にする
 */
export const runMain = async (main: () => Promise<void>): Promise<void> => {
  try {
    await main();
  } catch (error) {
    console.error(toErrorMessage(error));
    process.exitCode = 1;
  }
};
