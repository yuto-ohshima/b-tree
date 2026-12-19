import {
  formatTree,
  HELP,
  parseInteger,
  parseOptions,
  repl,
  runMain,
  type StepResult,
  splitCommand,
} from "@cli";
import { type BTree, init, insert, remove, search } from "./b-tree";

const parseKey = parseInteger("キー");

/**
 * 1行のコマンドを木に対して実行し、新しい木と表示する文字列を返す
 *
 * @throws {Error} コマンドや引数が正しくないとき
 */
const execute =
  (line: string) =>
  (tree: BTree<string>): StepResult<BTree<string>> => {
    const { command, args } = splitCommand(line);

    switch (command) {
      case "": {
        return { state: tree, output: "" };
      }
      case "insert": {
        const key = parseKey(args[0]);
        const value = args.slice(1).join(" ");
        if (value === "") {
          throw new Error("value を指定してください: insert <key> <value>");
        }
        return {
          state: insert(key, value)(tree),
          output: `${key} に ${value} を入れました`,
        };
      }
      case "remove": {
        const key = parseKey(args[0]);
        return {
          state: remove(key)(tree),
          output: `${key} を取り除きました`,
        };
      }
      case "search": {
        const key = parseKey(args[0]);
        const value = search(key)(tree);
        return {
          state: tree,
          output: value === undefined ? `${key} は見つかりません` : value,
        };
      }
      case "print": {
        return { state: tree, output: formatTree(tree.root).join("\n") };
      }
      case "help": {
        return { state: tree, output: HELP };
      }
      default: {
        throw new Error(`不明なコマンドです: ${command}（help で一覧を表示）`);
      }
    }
  };

await runMain(async () => {
  const { degree } = parseOptions();
  const tree = init<string>({ minimumDegree: degree });

  await repl({
    banner: `B-tree dop 版（最小次数 ${tree.minimumDegree}）。help でコマンド一覧を表示します。`,
    initial: tree,
    step: execute,
  });
});
