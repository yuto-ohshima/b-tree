/**
 * 親と子をつなぐ1行の罫線を描く
 *
 * 一番左の子から一番右の子までを横線でつなぎ、子の位置で下に、親の位置で上に枝を出す。
 *
 * @param anchors 子の真ん中の位置（左から順）
 * @param center 親の真ん中の位置
 */
export const connector = (
  anchors: ReadonlyArray<number>,
  center: number,
): string => {
  const first = Math.min(...anchors);
  const last = Math.max(...anchors);

  return Array.from({ length: last + 1 }, (_, x) => {
    const isChild = anchors.includes(x);
    const isParent = x === center;

    if (x < first) {
      return " ";
    }
    /**
     * 子が1つだけなら、親からまっすぐ下ろす
     */
    if (first === last) {
      return "│";
    }
    if (x === first) {
      return "┌";
    }
    if (x === last) {
      return "┐";
    }
    if (isChild && isParent) {
      return "┼";
    }
    if (isChild) {
      return "┬";
    }
    if (isParent) {
      return "┴";
    }
    return "─";
  }).join("");
};
