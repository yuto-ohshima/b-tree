import {
  formatTree,
  HELP,
  parseInteger,
  parseOptions,
  repl,
  runMain,
  splitCommand,
} from "@cli";
import { BTree } from "./b-tree";

/**
 * 対話形式で B-tree を操作する CLI
 *
 * 1行ずつコマンドを読み、持っている木を書き換えたり、結果を表示したりする
 */
class BTreeCli {
  private readonly parseKey = parseInteger("キー");

  /**
   * @param tree 操作する木
   */
  constructor(private readonly tree: BTree<string>) {}

  /**
   * exit が入力されるまで、コマンドを読んで実行し続ける
   *
   * 木はこのクラスが持って書き換えるので、repl にはそのまま同じ木を状態として渡す
   */
  async run(): Promise<void> {
    await repl({
      banner: `B-tree oop 版（最小次数 ${this.tree.minimumDegree}）。help でコマンド一覧を表示します。`,
      initial: this.tree,
      step: (line) => (tree) => ({ state: tree, output: this.execute(line) }),
    });
  }

  /**
   * 1行のコマンドを実行し、表示する文字列を返す
   * 何も表示しないときは空文字
   *
   * @throws {Error} コマンドや引数が正しくないとき
   */
  execute(line: string): string {
    const { command, args } = splitCommand(line);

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
        return formatTree(this.tree.root).join("\n");
      }
      case "help": {
        return HELP;
      }
      default: {
        throw new Error(`不明なコマンドです: ${command}（help で一覧を表示）`);
      }
    }
  }
}

await runMain(async () => {
  const { degree } = parseOptions();
  await new BTreeCli(new BTree<string>(degree)).run();
});
