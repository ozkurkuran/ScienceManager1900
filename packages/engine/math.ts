import { b, pilot } from "../content";
import type { Reading } from "../contracts";
export const version = "1.0.0";
/** One step of FNV-1a per character. */
function mix(h: number, text: string): number {
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h;
}
let drawnSeed: string | undefined;
let seedHash = 0;
export function random(seed: string, ...args: (number | string)[]) {
  if (seed !== drawnSeed) {
    drawnSeed = seed;
    // Everything up to the arguments is the same for every draw of a career.
    seedHash = mix(2166136261, JSON.stringify([version, seed]).slice(0, -1));
  }
  // Same text as JSON.stringify([version, seed, ...args]), without the part already mixed.
  let h = mix(seedHash, args.length ? "," + JSON.stringify(args).slice(1) : "]");
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return (((h ^ (h >>> 16)) >>> 0) + 0.5) / 4294967296;
}
export function normal(seed: string, ...args: (number | string)[]) {
  return (
    Math.sqrt(-2 * Math.log(random(seed, ...args, 0))) *
    Math.cos(2 * Math.PI * random(seed, ...args, 1))
  );
}
export function threshold(
  seed: string,
  a: number,
  q: number,
  n: number,
  science = false,
) {
  return Math.max(
    1,
    Math.round(
      b.lambda *
        (science ? pilot[q].effort : b.work[q]) *
        (-Math.log(1 - random(seed, "threshold", a, q, n))) ** (1 / b.shape),
    ),
  );
}
export function evidence(data: Reading[]) {
  const groups = new Map<string, { weight: number; sum: number; bias: number }>();
  for (const { g, y, s, blind } of data) {
    // One systematic error per source, even across repeated readings.
    const r = groups.get(g) ?? { weight: 0, sum: 0, bias: blind ? b.bias / 2 : b.bias };
    r.weight += 1 / s ** 2;
    r.sum += y / s ** 2;
    groups.set(g, r);
  }
  let l = Math.log(b.prior / (1 - b.prior));
  for (const { weight, sum, bias } of groups.values())
    l += ((2 * sum) / weight - 1) / (2 * (1 / weight + bias ** 2));
  const p = Math.round(1e6 / (1 + Math.exp(-l))) / 1e6;
  return { p, groups: groups.size, strong: p >= b.strong && groups.size >= 2 };
}
export const date = (t: number) =>
  new Date(Date.UTC(1900, 0, 1 + t * 7)).toISOString().slice(0, 10);
export const score = (a: number, r: number, u: number, d: number, n: number) =>
  Math.round((30 * a + 25 * r + 20 * u + 15 * d + 10 * n) / 100);
