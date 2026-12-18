import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import type { BTreeNode, BTreeRoot } from "./domain";
import { BTreeRootMethod } from "./domain";

/**
 * コマンドを1つ実行した結果
 */
type Result = {
  /**
   * コマンドを実行した後の木
   */
  tree: BTreeRoot<string>;
  /**
   * 画面に出す文字列。何も出さないときは空文字
   */
  output: string;
};

const HELP = [
  "コマンド:",
  "  insert <key> <value>  key と value を入れる（key は整数）",
  "  remove <key>          key を取り除く",
  "  search <key>          key に対応する値を表示する",
  "  print                 木の形を表示する",
  "  help                  この説明を表示する",
  "  exit                  終了する",
].join("\n");

/**
 * 文字列を整数のキーとして読む
 *
 * @throws {Error} 整数として読めないとき
 */
const parseKey = (raw: string | undefined): number => {
  const key = Number(raw);
  if (raw === undefined || raw === "" || !Number.isInteger(key)) {
    throw new Error(`キーは整数で指定してください: ${raw ?? "（なし）"}`);
  }
  return key;
};

/**
 * ノードとその子孫を、深さに応じて字下げした行の配列にする
 */
const format = <V>(node: BTreeNode<V>, depth: number): Array<string> => [
  `${"  ".repeat(depth)}[${node.keys.join(", ")}]`,
  ...node.children.flatMap((child) => format(child, depth + 1)),
];

/**
 * 1行のコマンドを木に対して実行し、新しい木と表示する文字列を返す
 *
 * @throws {Error} コマンドや引数が正しくないとき
 */
const execute =
  (line: string) =>
  (tree: BTreeRoot<string>): Result => {
    const [command = "", ...args] = line.trim().split(/\s+/);

    switch (command) {
      case "": {
        return { tree, output: "" };
      }
      case "insert": {
        const key = parseKey(args[0]);
        const value = args.slice(1).join(" ");
        if (value === "") {
          throw new Error("value を指定してください: insert <key> <value>");
        }
        return {
          tree: BTreeRootMethod.insert(key, value)(tree),
          output: `${key} に ${value} を入れました`,
        };
      }
      case "remove": {
        const key = parseKey(args[0]);
        return {
          tree: BTreeRootMethod.remove(key)(tree),
          output: `${key} を取り除きました`,
        };
      }
      case "search": {
        const key = parseKey(args[0]);
        const value = BTreeRootMethod.search(key)(tree);
        return {
          tree,
          output: value === undefined ? `${key} は見つかりません` : value,
        };
      }
      case "print": {
        return { tree, output: format(tree.root, 0).join("\n") };
      }
      case "help": {
        return { tree, output: HELP };
      }
      default: {
        throw new Error(`不明なコマンドです: ${command}（help で一覧を表示）`);
      }
    }
  };

const main = async (): Promise<void> => {
  const { values } = parseArgs({
    options: {
      degree: { type: "string", short: "t", default: "2" },
    },
  });

  let tree = BTreeRootMethod.init<string>({
    minimumDegree: Number(values.degree),
  });

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  console.log(
    `B-tree dop 版（最小次数 ${tree.minimumDegree}）。help でコマンド一覧を表示します。`,
  );
  rl.setPrompt("> ");
  rl.prompt();

  for await (const line of rl) {
    if (line.trim() === "exit") {
      break;
    }
    try {
      const result = execute(line)(tree);
      tree = result.tree;
      if (result.output !== "") {
        console.log(result.output);
      }
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
    }
    rl.prompt();
  }

  rl.close();
};

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
