/**
 * line を左から offset 文字ずらして置き、幅が width になるよう右を空白で埋める
 */
export const place =
  (width: number) =>
  (line: string, offset: number): string => {
    return `${" ".repeat(offset)}${line}`.padEnd(width);
  };
