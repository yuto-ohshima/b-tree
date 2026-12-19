import { parseArgs } from "node:util";
import { parseInteger } from "../parse-integer";

/**
 * 起動時に指定できるオプション
 */
type Options = {
  /**
   * 最小次数 t（-t / --degree、指定しなければ 2）
   */
  readonly degree: number;
};

/**
 * コマンドライン引数からオプションを読む
 *
 * @throws {Error} 知らないオプションがあるときや、最小次数が整数でないとき
 */
export const parseOptions = (): Options => {
  const { values } = parseArgs({
    options: {
      degree: { type: "string", short: "t", default: "2" },
    },
  });
  return { degree: parseInteger("最小次数")(values.degree) };
};

export type { Options };
