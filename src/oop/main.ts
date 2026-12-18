import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import { BTree } from "./b-tree";
import type { ReadonlyBTreeNode } from "./b-tree-node";

/**
 * 対話形式で B-tree を操作する CLI
 *
 * 1行ずつコマンドを読み、持っている木を書き換えたり、結果を表示したりする。
 */
class BTreeCli {
  private static readonly HELP = [
    "コマンド:",
    "  insert <key> <value>  key と value を入れる（key は整数）",
    "  remove <key>          key を取り除く",
    "  search <key>          key に対応する値を表示する",
    "  print                 木の形を表示する",
    "  help                  この説明を表示する",
    "  exit                  終了する",
  ].join("\n");

  /**
   * @param tree 操作する木
   */
  constructor(private readonly tree: BTree<string>) {}

  /**
   * exit が入力されるまで、コマンドを読んで実行し続ける
   */
  async run(): Promise<void> {
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    console.log(
      `B-tree oop 版（最小次数 ${this.tree.minimumDegree}）。help でコマンド一覧を表示します。`,
    );
    rl.setPrompt("> ");
    rl.prompt();

    for await (const line of rl) {
      if (line.trim() === "exit") {
        break;
      }
      try {
        const output = this.execute(line);
        if (output !== "") {
          console.log(output);
        }
      } catch (error) {
        console.error(error instanceof Error ? error.message : error);
      }
      rl.prompt();
    }

    rl.close();
  }

  /**
   * 1行のコマンドを実行し、表示する文字列を返す。何も表示しないときは空文字
   *
   * @throws {Error} コマンドや引数が正しくないとき
   */
  execute(line: string): string {
    const [command = "", ...args] = line.trim().split(/\s+/);

    switch (command) {
      case "": {
        return "";
      }
      case "insert": {
        const key = this.parseKey(args[0]);
        const value = args.slice(1).join(" ");
        if (value === "") {
          throw new Error("value を指定してください: insert <key> <value>");
        }
        this.tree.insert(key, value);
        return `${key} に ${value} を入れました`;
      }
      case "remove": {
        const key = this.parseKey(args[0]);
        this.tree.remove(key);
        return `${key} を取り除きました`;
      }
      case "search": {
        const key = this.parseKey(args[0]);
        const value = this.tree.search(key);
        return value === undefined ? `${key} は見つかりません` : value;
      }
      case "print": {
        return this.format(this.tree.root, 0).join("\n");
      }
      case "help": {
        return BTreeCli.HELP;
      }
      default: {
        throw new Error(`不明なコマンドです: ${command}（help で一覧を表示）`);
      }
    }
  }

  /**
   * 文字列を整数のキーとして読む
   *
   * @throws {Error} 整数として読めないとき
   */
  private parseKey(raw: string | undefined): number {
    const key = Number(raw);
    if (raw === undefined || raw === "" || !Number.isInteger(key)) {
      throw new Error(`キーは整数で指定してください: ${raw ?? "（なし）"}`);
    }
    return key;
  }

  /**
   * ノードとその子孫を、深さに応じて字下げした行の配列にする
   */
  private format(node: ReadonlyBTreeNode<string>, depth: number): string[] {
    return [
      `${"  ".repeat(depth)}[${node.keys.join(", ")}]`,
      ...node.children.flatMap((child) => this.format(child, depth + 1)),
    ];
  }
}

const main = async (): Promise<void> => {
  const { values } = parseArgs({
    options: {
      degree: { type: "string", short: "t", default: "2" },
    },
  });

  await new BTreeCli(new BTree<string>(Number(values.degree))).run();
};

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
