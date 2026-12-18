import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import type { BTreeRoot } from "@dop-with-ddd/domain";
import { BTreeRootMethod } from "@dop-with-ddd/domain";
import { BTree } from "@oop/b-tree";

/**
 * 使える実装の種類
 *
 * - dop: データ指向プログラミング + DDD で書いた実装（src/dop-with-ddd）
 * - oop: オブジェクト指向で書いた実装（src/oop）
 */
type Paradigm = "dop" | "oop";

/**
 * 木の形を表示するために読むノード
 */
type PrintableNode = {
  readonly keys: ReadonlyArray<number>;
  readonly children: ReadonlyArray<PrintableNode>;
};

/**
 * CLI から使う B-tree の操作
 *
 * dop 版（新しい木を返す）と oop 版（木自身を書き換える）の違いをここで吸収する。
 * どちらの実装でも、操作の後の木を返す。
 */
type Tree = {
  readonly paradigm: Paradigm;
  readonly minimumDegree: number;
  readonly root: PrintableNode;
  insert: (key: number, value: string) => Tree;
  remove: (key: number) => Tree;
  search: (key: number) => string | undefined;
};

/**
 * dop 版の木を、CLI から使う形に包む
 */
const fromDop = (tree: BTreeRoot<string>): Tree => ({
  paradigm: "dop",
  minimumDegree: tree.minimumDegree,
  root: tree.root,
  insert: (key, value) => fromDop(BTreeRootMethod.insert(key, value)(tree)),
  remove: (key) => fromDop(BTreeRootMethod.remove(key)(tree)),
  search: (key) => BTreeRootMethod.search(key)(tree),
});

/**
 * oop 版の木を、CLI から使う形に包む
 *
 * 操作のたびに包み直して、書き換わった後の根を読む。
 */
const fromOop = (tree: BTree<string>): Tree => ({
  paradigm: "oop",
  minimumDegree: tree.minimumDegree,
  root: tree.root,
  insert: (key, value) => {
    tree.insert(key, value);
    return fromOop(tree);
  },
  remove: (key) => {
    tree.remove(key);
    return fromOop(tree);
  },
  search: (key) => tree.search(key),
});

/**
 * 文字列を実装の種類として読む
 *
 * @throws {Error} dop でも oop でもないとき
 */
const parseParadigm = (raw: string): Paradigm => {
  if (raw === "dop" || raw === "oop") {
    return raw;
  }
  throw new Error(`実装は dop か oop で指定してください: ${raw}`);
};

/**
 * 指定された実装で、空の木を作る
 *
 * @throws {Error} 最小次数が2以上の整数でないとき
 */
const createTree = (paradigm: Paradigm, minimumDegree: number): Tree => {
  return paradigm === "oop"
    ? fromOop(new BTree<string>(minimumDegree))
    : fromDop(BTreeRootMethod.init<string>({ minimumDegree }));
};

/**
 * コマンドを1つ実行した結果
 */
type Result = {
  /**
   * コマンドを実行した後の木
   */
  tree: Tree;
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
const format = (node: PrintableNode, depth: number): Array<string> => [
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
  (tree: Tree): Result => {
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
          tree: tree.insert(key, value),
          output: `${key} に ${value} を入れました`,
        };
      }
      case "remove": {
        const key = parseKey(args[0]);
        return {
          tree: tree.remove(key),
          output: `${key} を取り除きました`,
        };
      }
      case "search": {
        const key = parseKey(args[0]);
        const value = tree.search(key);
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
      paradigm: { type: "string", short: "p", default: "dop" },
    },
  });

  let tree = createTree(parseParadigm(values.paradigm), Number(values.degree));

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  console.log(
    `B-tree（実装 ${tree.paradigm}、最小次数 ${tree.minimumDegree}）。help でコマンド一覧を表示します。`,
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
