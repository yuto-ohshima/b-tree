import {
  formatTree,
  HELP,
  type PrintableNode,
  parseInteger,
  parseOptions,
  repl,
  runMain,
  type StepResult,
  splitCommand,
} from "@cli";
import { type BTree, init, insert, remove, search } from "./b-tree";
import type { BTreeNode } from "./b-tree-node";

const parseKey = parseInteger("キー");

/**
 * ノードを、表示用の「キーと子」の形にする
 */
const toPrintable = <V>(node: BTreeNode<V>): PrintableNode => ({
  keys: node.entries.map((entry) => entry.key),
  children: node.kind === "leaf" ? [] : node.children.map(toPrintable),
});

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
        return {
          state: tree,
          output: formatTree(toPrintable(tree.root)).join("\n"),
        };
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
