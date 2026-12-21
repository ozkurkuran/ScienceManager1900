import { PALETTE as P, type Paint } from "./pixel";

/**
 * Silhouettes for instruments without a hand-placed sprite, part A: electronics,
 * computing, observatories and accelerators. Every function draws above a table
 * whose surface is at `top`, inside about ±14 × 36 art pixels. `s` is a stable
 * per-model number that varies colours and counts so related models differ.
 */
export type Shape = (px: Paint, cx: number, top: number, s: number, broken: boolean) => void;

const accent = (s: number) => [P.rust, P.copper, P.glass, P.brassLight, P.spark][s % 5];
const trim = (s: number) => [P.steel, P.brass, P.copperDark, P.glassDark][(s >> 3) % 4];
const plinth = (px: Paint, cx: number, top: number, w = 24) => px(cx - w / 2, top - 2, w, 3, P.steelDark);
const lamps = (px: Paint, x: number, y: number, n: number, s: number, on: boolean) => {
  for (let i = 0; i < n; i++) px(x + i * 3, y, 2, 2, on && (s >> i) & 1 ? P.spark : P.ink);
};

export const meter: Shape = (px, cx, top) => {
  px(cx - 8, top - 14, 16, 14, P.steelDark);
  px(cx - 8, top - 14, 16, 1, P.steel);
  px(cx - 6, top - 12, 12, 9, P.paper);
  for (let i = 0; i < 5; i++) px(cx - 1 + i, top - 4 - i * 2, 1, 2, P.rust);
  px(cx - 6, top - 3, 12, 1, P.ink);
};
export const tube: Shape = (px, cx, top, s, broken) => {
  plinth(px, cx, top, 14);
  for (let i = 0; i < 20; i++) {
    const half = Math.round(7 * Math.sin((Math.PI * (i + 1)) / 21));
    px(cx - half, top - 4 - i, half * 2 + 1, 1, i % 7 === 6 ? P.glass : P.glassDark);
  }
  px(cx - 1, top - 24, 3, 2, P.steel);
  px(cx - 1, top - 20 + (s % 3), 3, 12, P.steelDark);
  px(cx - 5, top - 9, 2, 5, trim(s));
  px(cx + 4, top - 9, 2, 5, trim(s));
  if (!broken) px(cx - 1, top - 11, 3, 2, accent(s));
};
export const scope: Shape = (px, cx, top, s) => {
  px(cx - 11, top - 22, 22, 22, P.steelDark);
  px(cx - 9, top - 20, 13, 13, P.ink);
  px(cx - 8, top - 19, 11, 11, P.glassDark);
  for (let i = 0; i < 11; i++) px(cx - 8 + i, top - 14 + Math.round(3 * Math.sin(i / 1.4 + s)), 1, 1, P.spark);
  for (let i = 0; i < 3; i++) px(cx + 6, top - 19 + i * 5, 3, 3, i === s % 3 ? accent(s) : P.steel);
  px(cx - 9, top - 5, 18, 2, P.ink);
};
export const telescope: Shape = (px, cx, top, s) => {
  plinth(px, cx, top, 20);
  px(cx - 2, top - 12, 4, 10, P.steelDark);
  for (let i = 0; i < 16; i++) px(cx - 8 + i, top - 14 - Math.floor(i / 2), 4, 6, i % 4 ? P.steel : P.brass);
  px(cx + 6, top - 28, 5, 3, P.ink);
  px(cx - 10, top - 14, 3, 6, trim(s));
};
export const dome: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 12, 24, 12, P.stone);
  for (let i = 0; i < 12; i++) {
    const half = Math.round(12 * Math.cos((i / 12) * (Math.PI / 2)));
    px(cx - half, top - 13 - i, half * 2, 1, i % 3 ? P.steel : P.steelDark);
  }
  px(cx + 1, top - 25, 3, 12, P.ink);
  px(cx - 2, top - 8, 4, 8, P.woodDark);
  px(cx + 7, top - 8, 3, 3, accent(s));
};
export const craft: Shape = (px, cx, top, s) => {
  px(cx - 4, top - 24, 8, 18, P.steel);
  px(cx - 4, top - 24, 8, 3, P.ink);
  px(cx - 3, top - 8, 6, 2, P.brassDark);
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      px(cx + side * (8 + i * 4) - (side < 0 ? 4 : 0), top - 18, 4, 9, i % 2 ? P.glassDark : P.window);
      px(cx + side * (8 + i * 4) - (side < 0 ? 4 : 0), top - 18, 4, 1, P.frame);
    }
  px(cx - 1, top - 28, 2, 4, P.brassLight);
  if (s % 2) px(cx - 6, top - 30, 12, 1, P.steel);
};
export const mirror: Shape = (px, cx, top, s) => {
  plinth(px, cx, top, 18);
  px(cx - 1, top - 10, 3, 9, P.steelDark);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3 - (r === 1 ? 0 : 1) + (r === 1 ? 1 : 0); c++)
      px(cx - 8 + c * 6 + (r === 1 ? 0 : 3), top - 30 + r * 6, 5, 5, (c + r + s) % 2 ? P.brassLight : P.brass);
  px(cx - 1, top - 34, 3, 3, P.steel);
};
export const dish: Shape = (px, cx, top, s) => {
  plinth(px, cx, top, 16);
  px(cx - 1, top - 14, 3, 12, P.steelDark);
  for (let i = 0; i < 12; i++) px(cx - 12 + i * 2, top - 26 + Math.abs(i - 6) * 1, 3, 3, i % 2 ? P.paper : P.smokeLight);
  px(cx - 1, top - 31, 2, 5, trim(s));
};
export const ring: Shape = (px, cx, top, s) => {
  px(cx - 13, top - 4, 26, 4, P.steelDark);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    px(cx + Math.round(Math.cos(a) * 12), top - 16 + Math.round(Math.sin(a) * 9), 3, 3, i % 4 ? P.steel : accent(s));
  }
  px(cx - 3, top - 18, 6, 4, P.ink);
  px(cx - 2, top - 17, 4, 2, P.glass);
};
export const torus: Shape = (px, cx, top, s) => {
  px(cx - 11, top - 3, 22, 3, P.steelDark);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    px(cx + Math.round(Math.cos(a) * 10), top - 15 + Math.round(Math.sin(a) * 8), 4, 4, i % 3 ? P.copper : P.copperDark);
  }
  px(cx - 3, top - 18, 6, 6, s % 2 ? P.spark : P.glass);
  px(cx - 1, top - 30, 2, 8, trim(s));
};
export const lshape: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 3, 24, 3, P.steelDark);
  px(cx - 11, top - 9, 18, 3, P.steel);
  px(cx + 6, top - 21, 3, 15, P.steel);
  px(cx - 12, top - 11, 3, 6, P.glass);
  px(cx + 5, top - 24, 5, 3, P.glass);
  px(cx - 5, top - 8, 3, 2, accent(s));
  px(cx + 9, top - 8, 3, 5, P.brass);
  if (s % 2) px(cx - 1, top - 13, 8, 1, P.spark);
};
export const rack: Shape = (px, cx, top, s) => {
  px(cx - 10, top - 32, 20, 32, P.steelDark);
  for (let i = 0; i < 5; i++) {
    px(cx - 9, top - 30 + i * 6, 18, 5, i % 2 ? P.ink : P.frame);
    lamps(px, cx - 7, top - 28 + i * 6, 3 + (s % 3), s * (i + 3), true);
    px(cx + 4, top - 28 + i * 6, 4, 1, trim(s + i));
  }
  px(cx - 10, top - 32, 20, 1, P.steel);
};
export const calc: Shape = (px, cx, top, s) => {
  px(cx - 7, top - 18, 14, 18, P.ink);
  px(cx - 5, top - 16, 10, 4, P.glassDark);
  px(cx - 4, top - 15, 5 + (s % 3), 2, P.spark);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) px(cx - 5 + c * 4, top - 10 + r * 3, 3, 2, r === 3 && c === 2 ? accent(s) : P.steel);
};
export const mechCalc: Shape = (px, cx, top, s) => {
  px(cx - 10, top - 12, 20, 12, P.brassDark);
  px(cx - 10, top - 12, 20, 2, P.brass);
  for (let c = 0; c < 6; c++) px(cx - 8 + c * 3, top - 17, 2, 5, P.paper);
  for (let c = 0; c < 6; c++) px(cx - 8 + c * 3, top - 9, 2, 3, P.ink);
  px(cx + 9, top - 20, 2, 12, P.steel);
  px(cx + 8, top - 22, 4, 3, accent(s));
};
export const pc: Shape = (px, cx, top, s) => {
  px(cx - 10, top - 20, 15, 14, P.smokeLight);
  px(cx - 8, top - 18, 11, 9, P.ink);
  px(cx - 7, top - 17, 9, 7, s % 2 ? P.glassDark : P.grass);
  px(cx - 9, top - 6, 13, 3, P.smokeLight);
  px(cx + 6, top - 10, 7, 9, P.smoke);
  px(cx + 7, top - 5, 5, 1, P.ink);
  px(cx - 10, top - 4, 18, 3, P.paper);
};
export const card: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 12, 24, 10, P.grassDark);
  px(cx - 12, top - 12, 24, 1, P.brass);
  px(cx - 6, top - 22, 12, 12, P.steelDark);
  for (let i = 0; i < 5; i++) px(cx - 5 + i * 2, top - 21, 1, 10, P.steel);
  px(cx + 8, top - 10, 3, 3, P.ink);
  lamps(px, cx - 10, top - 10, 3, s, true);
};
export const quantum: Shape = (px, cx, top, s) => {
  px(cx - 9, top - 4, 18, 4, P.steelDark);
  px(cx - 7, top - 12, 14, 8, P.copperDark);
  px(cx - 5, top - 20, 10, 8, P.copper);
  px(cx - 3, top - 26, 6, 6, P.brassLight);
  px(cx - 2, top - 33, 4, 7, P.steel);
  px(cx - 1, top - 14 + (s % 3), 3, 3, accent(s));
  for (let i = 0; i < 3; i++) px(cx - 6 + i * 5, top - 12, 1, 8, P.brass);
};
export const cryo: Shape = (px, cx, top, s) => {
  px(cx - 10, top - 32, 20, 3, P.steel);
  for (let i = 0; i < 4; i++) {
    px(cx - 9 + i * 2, top - 29 + i * 6, 18 - i * 4, 2, i % 2 ? P.copper : P.brassLight);
    px(cx - 7 + i, top - 27 + i * 6, 1, 4, P.steel);
    px(cx + 6 - i, top - 27 + i * 6, 1, 4, P.steel);
  }
  px(cx - 3, top - 7, 6, 5, P.glassDark);
  px(cx + 9, top - 30, 2, 28, trim(s));
};
