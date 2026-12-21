export type Part = [string, number, number];
export function rating(parts: Part[]) {
  return Math.round(
    parts.reduce(
      (n, [, weight, value]) => n + weight * Math.min(1, Math.max(0, value)),
      0,
    ),
  );
}
