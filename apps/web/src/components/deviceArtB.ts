import { PALETTE as P, type Paint } from "./pixel";
import type { Shape } from "./deviceArtA";

/** Silhouettes, part B: biology, chemistry, imaging, nuclear and fabrication. */
const accent = (s: number) => [P.rust, P.copper, P.glass, P.brassLight, P.spark][s % 5];
const trim = (s: number) => [P.steel, P.brass, P.copperDark, P.glassDark][(s >> 3) % 4];
const plinth = (px: Paint, cx: number, top: number, w = 24) => px(cx - w / 2, top - 2, w, 3, P.steelDark);
const disc = (px: Paint, cx: number, cy: number, r: number, c: string) => {
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(r * r - y * y));
    px(cx - half, cy + y, half * 2 + 1, 1, c);
  }
};

export const seq: Shape = (px, cx, top, s) => {
  px(cx - 11, top - 16, 22, 16, P.paper);
  px(cx - 11, top - 16, 22, 2, P.steel);
  px(cx - 9, top - 13, 11, 9, P.ink);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) px(cx - 8 + c * 2, top - 11 + r * 2, 1, 1, (c + r + s) % 3 ? P.glass : accent(s));
  px(cx + 4, top - 12, 5, 3, P.steelDark);
  px(cx + 4, top - 7, 5, 2, accent(s));
  px(cx - 6, top - 20, 12, 4, P.smokeLight);
  px(cx - 6, top - 20, 12, 1, trim(s));
};
export const cycler: Shape = (px, cx, top, s) => {
  px(cx - 10, top - 10, 20, 10, P.steelDark);
  px(cx - 8, top - 16, 16, 6, P.smokeLight);
  for (let i = 0; i < 6; i++) px(cx - 6 + i * 2, top - 15, 1, 4, P.glass);
  px(cx - 9, top - 7, 6, 3, P.ink);
  px(cx - 8, top - 6, 1 + (s % 4), 1, P.spark);
  px(cx + 4, top - 7, 4, 4, accent(s));
};
export const centrifuge: Shape = (px, cx, top, s) => {
  px(cx - 11, top - 12, 22, 12, P.steelDark);
  disc(px, cx, top - 14, 9, P.steel);
  px(cx - 9, top - 14, 18, 2, P.smokeLight);
  px(cx - 8, top - 20, 16, 2, P.glassDark);
  px(cx - 1, top - 23, 3, 3, trim(s));
  px(cx + 6, top - 8, 3, 3, accent(s));
};
export const gel: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 5, 24, 5, P.paper);
  px(cx - 12, top - 5, 24, 1, P.steel);
  px(cx - 10, top - 12, 20, 7, P.glassDark);
  px(cx - 9, top - 11, 18, 5, P.glass);
  for (let i = 0; i < 5; i++) px(cx - 7 + i * 3, top - 10 + (i + s) % 3, 2, 1, accent(i + s));
  px(cx - 12, top - 14, 3, 9, P.rust);
  px(cx + 9, top - 14, 3, 9, P.ink);
};
export const column: Shape = (px, cx, top, s) => {
  plinth(px, cx, top, 20);
  px(cx - 5, top - 30, 10, 28, P.steel);
  px(cx - 5, top - 30, 2, 28, P.smokeLight);
  px(cx - 7, top - 32, 14, 3, P.steelDark);
  px(cx - 7, top - 20, 14, 2, P.steelDark);
  px(cx + 5, top - 16, 6, 6, P.ink);
  px(cx + 6, top - 15, 4, 4, P.glassDark);
  px(cx - 9, top - 12, 3, 8, trim(s));
};
export const probe: Shape = (px, cx, top, s) => {
  px(cx - 10, top - 4, 20, 4, P.steelDark);
  px(cx - 7, top - 20, 14, 16, P.glassDark);
  px(cx - 6, top - 19, 12, 14, P.glass);
  px(cx - 1, top - 17, 2, 12, P.steel);
  px(cx - 1, top - 6, 2, 1, accent(s));
  px(cx - 8, top - 22, 16, 2, P.brass);
};
export const magnet: Shape = (px, cx, top, s) => {
  plinth(px, cx, top, 20);
  px(cx - 8, top - 28, 16, 26, P.steelDark);
  px(cx - 8, top - 28, 3, 26, P.steel);
  px(cx - 8, top - 22, 16, 2, trim(s));
  px(cx - 8, top - 12, 16, 2, trim(s));
  px(cx - 3, top - 32, 6, 4, P.brass);
  px(cx - 1, top - 36, 2, 4, P.smokeLight);
  px(cx + 8, top - 10, 5, 4, P.ink);
  px(cx + 9, top - 9, 3, 2, accent(s));
};
export const mspec: Shape = (px, cx, top, s) => {
  px(cx - 13, top - 4, 26, 4, P.steelDark);
  px(cx - 12, top - 10, 10, 6, P.ink);
  px(cx - 11, top - 9, 8, 4, P.glassDark);
  for (let i = 0; i < 10; i++) px(cx - 2 + i, top - 8 - Math.floor(i / 2), 3, 3, i % 3 ? P.steel : P.smokeLight);
  px(cx + 6, top - 21, 6, 8, P.copperDark);
  px(cx + 7, top - 20, 4, 6, P.copper);
  px(cx + 9, top - 26, 2, 5, trim(s));
  px(cx - 10, top - 14, 3, 4, accent(s));
};
export const chrom: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 14, 14, 14, P.paper);
  px(cx - 10, top - 12, 10, 6, P.ink);
  px(cx - 9, top - 10 + (s % 3), 8, 1, P.spark);
  for (let i = 0; i < 4; i++) px(cx + 3 + (i % 2), top - 24 + i * 4, 8, 2, P.copper);
  px(cx + 2, top - 24, 2, 22, P.steel);
  px(cx - 8, top - 18, 6, 3, trim(s));
  px(cx + 2, top - 4, 10, 3, P.steelDark);
};
export const spectro: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 12, 24, 12, P.steelDark);
  px(cx - 12, top - 12, 24, 2, P.steel);
  px(cx - 9, top - 9, 4, 4, P.ink);
  for (let i = 0; i < 5; i++) px(cx - 4 + i * 2, top - 20 + i, 2, 8, [P.rust, P.brassLight, P.grass, P.glass, P.window][(i + s) % 5]);
  px(cx + 7, top - 10, 4, 4, P.paper);
  px(cx + 8, top - 9, 2, 1, P.ink);
};
export const phmeter: Shape = (px, cx, top, s) => {
  px(cx - 10, top - 3, 12, 3, P.smokeLight);
  px(cx - 8, top - 14, 8, 11, P.paper);
  px(cx - 6, top - 12, 4, 3, P.glassDark);
  px(cx - 6, top - 12, 1 + (s % 3), 1, P.spark);
  px(cx + 4, top - 22, 1, 20, P.steel);
  px(cx + 3, top - 22, 5, 1, P.steel);
  px(cx + 5, top - 12, 5, 9, P.glass);
  px(cx + 6, top - 8, 3, 4, accent(s));
};
export const counter: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 14, 12, 14, P.steelDark);
  px(cx - 10, top - 12, 8, 6, P.paper);
  px(cx - 8, top - 11, 1, 3, P.rust);
  px(cx - 10, top - 4, 4, 2, P.ink);
  px(cx + 2, top - 6, 9, 3, P.steel);
  px(cx + 2, top - 6, 9, 1, P.smokeLight);
  px(cx + 9, top - 8, 3, 7, trim(s));
  px(cx - 1, top - 5, 3, 1, P.ink);
};
export const chamber: Shape = (px, cx, top, s) => {
  px(cx - 9, top - 4, 18, 4, P.steelDark);
  px(cx - 8, top - 22, 16, 18, P.glassDark);
  px(cx - 7, top - 21, 14, 16, P.glass);
  for (let i = 0; i < 4 + (s % 3); i++) px(cx - 5 + i * 2, top - 19 + ((i * 3 + s) % 9), 1, 3, P.paper);
  px(cx - 9, top - 24, 18, 2, P.brass);
  px(cx - 1, top - 28, 2, 4, P.steel);
};
export const gantry: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 5, 24, 5, P.steelDark);
  px(cx - 10, top - 26, 20, 22, P.paper);
  px(cx - 10, top - 26, 20, 2, P.smokeLight);
  disc(px, cx, top - 15, 7, P.ink);
  disc(px, cx, top - 15, 5, P.glassDark);
  px(cx - 14, top - 12, 28, 3, P.smokeLight);
  px(cx - 14, top - 9, 28, 1, P.steel);
  px(cx + 7, top - 24, 2, 2, accent(s));
};
export const eeg: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 14, 12, 14, P.woodDark);
  px(cx - 10, top - 12, 8, 4, P.paper);
  for (let i = 0; i < 7; i++) px(cx - 10 + i, top - 11 + Math.round(1.5 * Math.sin(i + s)), 1, 1, P.ink);
  disc(px, cx + 6, top - 12, 5, P.paper);
  disc(px, cx + 6, top - 12, 3, P.glassDark);
  px(cx + 5, top - 25, 2, 8, P.steel);
  px(cx + 2, top - 26, 8, 1, trim(s));
};
export const clamp: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 3, 24, 3, P.steelDark);
  px(cx - 10, top - 14, 8, 11, P.smokeLight);
  px(cx - 9, top - 12, 6, 3, P.ink);
  px(cx - 9, top - 11, 1 + (s % 4), 1, P.spark);
  px(cx + 4, top - 5, 6, 2, P.steel);
  px(cx + 7, top - 22, 1, 17, P.steel);
  px(cx + 5, top - 23, 4, 2, P.brass);
  px(cx - 1, top - 8, 4, 3, P.glassDark);
};
export const ccd: Shape = (px, cx, top, s) => {
  px(cx - 7, top - 4, 14, 4, P.steelDark);
  px(cx - 6, top - 18, 12, 14, P.ink);
  px(cx - 4, top - 16, 8, 8, P.glassDark);
  px(cx - 3, top - 15, 6, 6, s % 2 ? P.glass : P.window);
  px(cx - 2, top - 24, 4, 6, P.steel);
  px(cx - 1, top - 22, 2, 3, P.brassLight);
  px(cx + 6, top - 12, 4, 2, accent(s));
};
export const laser: Shape = (px, cx, top, s) => {
  px(cx - 13, top - 4, 26, 4, P.woodDark);
  px(cx - 12, top - 12, 16, 8, P.steelDark);
  px(cx - 11, top - 11, 14, 2, P.steel);
  px(cx + 4, top - 10, 9, 4, P.brass);
  px(cx + 13, top - 9, 1, 2, P.spark);
  if (s % 2) px(cx + 4, top - 8, 10, 1, P.rust);
  px(cx - 8, top - 16, 3, 4, accent(s));
};
export const clock: Shape = (px, cx, top, s) => {
  px(cx - 9, top - 24, 18, 24, P.woodDark);
  px(cx - 8, top - 23, 16, 22, P.steelDark);
  disc(px, cx, top - 16, 6, P.paper);
  px(cx, top - 21, 1, 5, P.ink);
  px(cx, top - 16, 4, 1, P.ink);
  for (let i = 0; i < 3; i++) px(cx - 6 + i * 4, top - 7, 3, 2, i === s % 3 ? P.spark : P.ink);
};
export const robot: Shape = (px, cx, top, s) => {
  px(cx - 8, top - 4, 16, 4, P.steelDark);
  px(cx - 3, top - 12, 6, 8, trim(s));
  px(cx - 2, top - 24, 3, 14, P.rust);
  px(cx - 2, top - 26, 12, 3, P.rust);
  px(cx + 8, top - 24, 3, 8, P.steel);
  px(cx + 7, top - 17, 5, 2, P.ink);
  px(cx - 1, top - 12, 4, 2, P.brassLight);
};
export const litho: Shape = (px, cx, top, s) => {
  px(cx - 13, top - 12, 26, 12, P.paper);
  px(cx - 13, top - 12, 26, 2, P.steel);
  px(cx - 11, top - 9, 9, 7, P.ink);
  px(cx - 4, top - 24, 8, 12, P.steelDark);
  px(cx - 2, top - 22, 4, 7, P.glassDark);
  px(cx - 1, top - 14, 2, 3, P.spark);
  px(cx + 4, top - 9, 7, 7, accent(s));
  px(cx - 10, top - 3, 20, 1, P.ink);
};
export const printer: Shape = (px, cx, top, s) => {
  px(cx - 11, top - 4, 22, 4, P.steelDark);
  px(cx - 10, top - 24, 2, 20, P.steel);
  px(cx + 8, top - 24, 2, 20, P.steel);
  px(cx - 10, top - 24, 20, 2, P.steel);
  px(cx - 5, top - 10, 10, 5, P.glassDark);
  px(cx - 3 + (s % 3), top - 22, 4, 4, P.ink);
  px(cx - 1 + (s % 3), top - 18, 1, 8, P.spark);
  for (let i = 0; i < 3; i++) px(cx - 4, top - 8 + i, 8 - i * 2, 1, P.copper);
};
export const autolab: Shape = (px, cx, top, s) => {
  px(cx - 13, top - 3, 26, 3, P.steelDark);
  px(cx - 12, top - 16, 10, 13, P.paper);
  px(cx - 11, top - 14, 8, 7, P.glassDark);
  px(cx + 2, top - 12, 10, 9, P.smokeLight);
  px(cx + 4, top - 10, 6, 5, P.ink);
  px(cx - 2, top - 26, 3, 14, P.rust);
  px(cx - 2, top - 27, 9, 3, P.rust);
  px(cx + 7, top - 26, 2, 5, trim(s));
};
export const seismo: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 3, 24, 3, P.woodDark);
  px(cx - 10, top - 26, 2, 24, P.woodLight);
  px(cx - 10, top - 26, 18, 2, P.woodLight);
  px(cx + 2, top - 24, 1, 12, P.steel);
  px(cx - 1, top - 12, 7, 6, P.steelDark);
  px(cx - 1, top - 12, 7, 1, P.steel);
  px(cx - 8, top - 9, 6, 4, P.paper);
  px(cx - 7, top - 8 + (s % 2), 4, 1, P.ink);
};
export const sphere: Shape = (px, cx, top, s) => {
  px(cx - 8, top - 4, 16, 4, P.steelDark);
  px(cx - 2, top - 16, 4, 12, P.woodLight);
  disc(px, cx, top - 24, 8, P.steel);
  disc(px, cx - 2, top - 26, 3, P.smokeLight);
  if (s % 2) px(cx + 8, top - 18, 4, 1, P.spark);
};
export const wires: Shape = (px, cx, top, s) => {
  plinth(px, cx, top, 22);
  for (let i = 0; i < 4; i++) px(cx - 9 + i * 6, top - 8 - (i * 3 + s) % 12, 2, 6 + (i * 3 + s) % 12, i % 2 ? P.steel : P.brass);
  px(cx - 10, top - 6, 20, 1, P.copperDark);
  px(cx - 6, top - 24 - (s % 4), 12, 2, accent(s));
};
export const buoy: Shape = (px, cx, top, s) => {
  px(cx - 4, top - 30, 8, 22, P.rust);
  px(cx - 4, top - 30, 8, 3, P.paper);
  px(cx - 1, top - 34, 2, 4, P.steel);
  px(cx - 5, top - 12, 10, 2, P.ink);
  px(cx - 1, top - 8, 2, 6, P.steelDark);
  px(cx - 7, top - 3, 14, 1, P.glassDark);
  px(cx + 3, top - 22, 1, 3, accent(s));
};
export const blocks: Shape = (px, cx, top, s) => {
  for (let i = 0; i < 4; i++) {
    px(cx - 10 + i * 4, top - 6 - i * 3, 12, 6 + i * 3 - (i === 3 ? 1 : 0), i % 2 ? P.steel : P.smokeLight);
    px(cx - 10 + i * 4, top - 6 - i * 3, 12, 1, P.paper);
  }
  px(cx - 12, top - 2, 24, 2, accent(s));
};
export const pile: Shape = (px, cx, top, s) => {
  px(cx - 8, top - 2, 16, 2, P.woodDark);
  for (let i = 0; i < 7; i++) {
    px(cx - 7, top - 4 - i * 3, 14, 1, i % 2 ? P.brass : P.paper);
    px(cx - 7, top - 5 - i * 3, 14, 2, i % 2 ? P.copper : P.steel);
  }
  px(cx - 7, top - 28, 1, 6, P.copperDark);
  px(cx + 6, top - 28 + (s % 3), 1, 6, P.steel);
};
export const gravimeter: Shape = (px, cx, top, s) => {
  px(cx - 10, top - 3, 20, 3, P.steelDark);
  disc(px, cx, top - 14, 9, P.brassDark);
  disc(px, cx, top - 14, 7, P.steel);
  px(cx - 1, top - 20, 2, 6, P.ink);
  px(cx - 1, top - 14, 6, 2, P.ink);
  px(cx - 1, top - 14, 2, 2, accent(s));
};
export const tunnel: Shape = (px, cx, top, s) => {
  px(cx - 13, top - 4, 26, 4, P.steelDark);
  px(cx - 13, top - 20, 4, 16, P.steel);
  px(cx + 9, top - 20, 4, 16, P.steel);
  px(cx - 13, top - 20, 26, 4, P.steel);
  px(cx - 9, top - 10, 18, 5, P.glassDark);
  px(cx - 6, top - 9, 6, 3, P.paper);
  px(cx - 12, top - 16, 2, 2, accent(s));
};
export const diffraction: Shape = (px, cx, top, s) => {
  px(cx - 12, top - 3, 24, 3, P.steelDark);
  px(cx - 12, top - 10, 8, 6, P.copperDark);
  px(cx - 11, top - 9, 6, 4, P.copper);
  px(cx - 4, top - 8, 10, 2, P.spark);
  px(cx + 6, top - 14, 2, 12, P.glassDark);
  disc(px, cx + 11, top - 8, 3, s % 2 ? P.ink : P.glassDark);
};
export const droplet: Shape = (px, cx, top, s) => {
  px(cx - 8, top - 3, 16, 3, P.steelDark);
  px(cx - 7, top - 22, 14, 3, P.brass);
  px(cx - 7, top - 7, 14, 3, P.brass);
  px(cx - 7, top - 22, 1, 18, P.glassDark);
  px(cx + 6, top - 22, 1, 18, P.glassDark);
  px(cx - 1, top - 15 + (s % 5), 2, 2, P.spark);
  px(cx - 11, top - 12, 3, 4, accent(s));
};
export const eyeCam: Shape = (px, cx, top, s) => {
  px(cx - 8, top - 3, 16, 3, P.steelDark);
  px(cx - 1, top - 14, 3, 11, P.steel);
  px(cx - 9, top - 24, 18, 10, P.ink);
  px(cx - 7, top - 22, 14, 6, P.steelDark);
  disc(px, cx - 3, top - 19, 2, P.glass);
  disc(px, cx + 3, top - 19, 2, P.glass);
  px(cx - 1, top - 23, 2, 1, accent(s));
};
