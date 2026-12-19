/**
 * CLI のコマンドの一覧
 *
 * dop 版と oop 版で、使えるコマンドは同じ。
 */
export const HELP = [
  "コマンド:",
  "  insert <key> <value>  key と value を入れる（key は整数）",
  "  remove <key>          key を取り除く",
  "  search <key>          key に対応する値を表示する",
  "  print                 木の形を表示する",
  "  help                  この説明を表示する",
  "  exit                  終了する",
].join("\n");
