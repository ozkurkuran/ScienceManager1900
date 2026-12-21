import { drawArt } from "./deviceArt";
import { conductivityBridge, instrument, kymograph, mirrorGalvanometer, stringGalvanometer } from "../../../../packages/content/instruments";
/**
 * Pixel-art toolkit. Scenes are drawn at "art pixel" resolution on a canvas
 * and shown at an integer scale with nearest-neighbour sampling. Every sprite
 * is drawn from data (device model, room kind, state) with whole-pixel
 * rectangles, so there is no anti-aliasing and the art stays crisp.
 */
export type Paint = (x: number, y: number, w: number, h: number, c: string) => void;

export const PALETTE = {
  void: "#0b141d",
  floorA: "#25313f",
  floorB: "#202b38",
  floorEdge: "#33414f",
  floorSide: "#121b25",
  wall: "#3a4a5a",
  wallDark: "#2c3a48",
  wallTrim: "#6b5a43",
  wainscot: "#4a3a2c",
  wainscotDark: "#3a2d22",
  window: "#8fb3c6",
  windowLight: "#c9dde6",
  frame: "#1a232d",
  wood: "#a7653c",
  woodLight: "#c88c57",
  woodTop: "#e8ba80",
  woodDark: "#7a4527",
  brass: "#e2b866",
  brassLight: "#ffe2a5",
  brassDark: "#9a6a34",
  copper: "#cd7545",
  copperDark: "#8f4a28",
  steel: "#9aa6b4",
  steelDark: "#5f6b78",
  glass: "#bde2e0",
  glassDark: "#82b9bf",
  ink: "#141b24",
  paper: "#f4efe4",
  smoke: "#8a8f96",
  smokeLight: "#c4c7cb",
  spark: "#fff1c4",
  rust: "#b4532a",
  roof: "#5a3b2e",
  roofLight: "#7a503d",
  brick: "#8a4b36",
  brickDark: "#6e3a2a",
  stone: "#c9bfa9",
  stoneDark: "#a89c84",
  sky: "#15202c",
  grass: "#3d5a3a",
  grassDark: "#2f4a2d",
} as const;
const P = PALETTE;

export function painter(ctx: CanvasRenderingContext2D): Paint {
  return (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
}

/** Filled 2:1 diamond centred on (cx, cy); hw = half width, hh = hw / 2. */
export function diamond(px: Paint, cx: number, cy: number, hw: number, fill: string, edge?: string) {
  const hh = hw / 2;
  for (let i = 0; i < hh; i++) {
    const half = 2 * (i + 1);
    px(cx - half, cy - hh + i, 2 * half, 1, fill);
    px(cx - half, cy + hh - 1 - i, 2 * half, 1, fill);
    if (edge) {
      for (const yy of [cy - hh + i, cy + hh - 1 - i]) {
        px(cx - half, yy, 2, 1, edge);
        px(cx + half - 2, yy, 2, 1, edge);
      }
    }
  }
}

/* ---------- Lab room ---------- */

const TILE = 32;
/** Room geometry for an n×n floor of 32×16 tiles. */
export function labGeometry(n: number) {
  const top: [number, number] = [16 + n * 16, 62];
  return {
    n,
    tile: TILE,
    top,
    w: n * TILE + 32,
    h: 62 + n * 16 + 8,
    tileCenter: (x: number, y: number): [number, number] => [
      top[0] + (x - y) * (TILE / 2),
      top[1] + TILE / 4 + (x + y) * (TILE / 4),
    ],
  };
}
type Geometry = ReturnType<typeof labGeometry>;

function walls(px: Paint, LAB: Geometry) {
  const [tx, ty] = LAB.top;
  const half = (LAB.n * LAB.tile) / 2;
  const H = 42;
  // back-left wall
  for (let x = tx - half; x <= tx; x++) {
    const base = ty + (tx - x) / 2;
    px(x, base - H, 1, H, P.wall);
    px(x, base - 12, 1, 12, P.wainscot);
    px(x, base - 13, 1, 1, P.wallTrim);
    px(x, base - H, 1, 2, P.wallTrim);
  }
  // back-right wall (slightly darker: light comes from the left)
  for (let x = tx; x <= tx + half; x++) {
    const base = ty + (x - tx) / 2;
    px(x, base - H, 1, H, P.wallDark);
    px(x, base - 12, 1, 12, P.wainscotDark);
    px(x, base - 13, 1, 1, P.wallTrim);
    px(x, base - H, 1, 2, P.wallTrim);
  }
  // window on the right wall
  for (let x = tx + 22; x <= tx + 42; x++) {
    const base = ty + (x - tx) / 2;
    const edge = x === tx + 22 || x === tx + 42;
    px(x, base - 36, 1, 18, edge ? P.frame : x === tx + 32 ? P.frame : P.window);
    if (!edge && x !== tx + 32) px(x, base - 35, 1, 3, P.windowLight);
    px(x, base - 27, 1, 1, P.frame);
  }
  // framed chart and shelf on the left wall
  for (let x = tx - 50; x <= tx - 34; x++) {
    const base = ty + (tx - x) / 2;
    const edge = x === tx - 50 || x === tx - 34;
    px(x, base - 34, 1, 14, edge ? P.frame : P.paper);
    if (!edge) {
      const k = x - (tx - 49);
      px(x, base - 22 - Math.round(Math.abs(Math.sin(k / 2.2)) * 8), 1, 1, P.rust);
    }
  }
  for (let x = tx - 26; x <= tx - 8; x++) {
    const base = ty + (tx - x) / 2;
    px(x, base - 24, 1, 2, P.woodDark);
    if ((x - tx) % 4 === 0) px(x, base - 30, 2, 6, x % 8 ? P.glassDark : P.copper);
  }
}

function floor(px: Paint, LAB: Geometry) {
  const [tx, ty] = LAB.top;
  const half = (LAB.n * LAB.tile) / 2;
  // floor thickness
  for (let x = tx - half; x <= tx + half; x++) {
    const base = ty + LAB.n * (LAB.tile / 4) * 2 - Math.abs(x - tx) / 2;
    px(x, base, 1, 4, P.floorSide);
  }
  for (let y = 0; y < LAB.n; y++)
    for (let x = 0; x < LAB.n; x++) {
      const [cx, cy] = LAB.tileCenter(x, y);
      diamond(px, cx, cy, LAB.tile / 2, (x + y) % 2 ? P.floorA : P.floorB, P.floorEdge);
    }
}

/** Static layer: walls and floor. Draw once and cache. */
export function drawRoom(px: Paint, g: Geometry) {
  walls(px, g);
  floor(px, g);
}

function table(px: Paint, cx: number, cy: number) {
  // legs
  for (const dx of [-10, -1, 8]) px(cx + dx, cy - 6, 2, 7, P.woodDark);
  // faces
  for (let i = 0; i < 12; i++) {
    px(cx - 12 + i, cy - 9 + Math.floor(i / 2), 1, 3, P.wood);
    px(cx + i, cy - 3 - Math.floor(i / 2), 1, 3, P.woodLight);
  }
  diamond(px, cx, cy - 12, 12, P.woodTop, P.woodLight);
}

/** Device sprite standing on a table; (cx, cy) is the tile centre. */
export function drawDevice(px: Paint, model: number, cx: number, cy: number, broken: boolean) {
  table(px, cx, cy);
  deviceShape(px, model, cx, cy, broken);
  if (broken) {
    const top = cy - 13;
    px(cx + 2, top - 32, 4, 3, P.smoke);
    px(cx + 4, top - 36, 5, 3, P.smokeLight);
    px(cx + 1, top - 40, 3, 3, P.smoke);
  }
}

const skip: Paint = () => {};
/** True when the model has its own silhouette rather than the shared meter. */
export function hasDeviceShape(model: number): boolean {
  return deviceShape(skip, model, 0, 0, false);
}

/** Draws the instrument above its table and reports whether the model has its own silhouette. */
export function deviceShape(px: Paint, model: number, cx: number, cy: number, broken: boolean): boolean {
  const top = cy - 13;
  // EQU models share silhouettes with related instruments.
  switch (model) {
    case 180002: // analytical balance
      px(cx - 11, top - 2, 22, 3, P.woodDark);
      px(cx - 1, top - 23, 3, 21, P.brassDark);
      px(cx - 10, top - 20, 21, 2, P.brass);
      for (const x of [-8, 8]) {
        px(cx+x, top-18, 1, 10, P.steel);
        px(cx+x-4, top-8, 9, 2, P.brassLight);
        px(cx+x-3, top-6, 7, 1, P.brassDark);
      }
      break;
    case 191505: case 191506: case 193012: case 194607: case 196104:
    case 196106: case 197601: case 197610: case 199112: case 201106: case 202107:
      px(cx-11, top-23, 22, 18, P.steelDark);
      px(cx-9, top-21, 14, 13, P.ink);
      for (let j=0;j<4;j++) px(cx-8, top-19+j*3, 10-j, 1, P.glass);
      px(cx+7, top-19, 2, 2, P.brassLight);
      px(cx-5, top-5, 10, 4, P.steel);
      px(cx-10, top-2, 20, 2, P.ink);
      break;
    case 0: // prism bench
      px(cx - 9, top - 2, 18, 2, P.steelDark);
      for (let i = 0; i < 8; i++) px(cx - i / 2, top - 3 - i, i + 1, 1, i > 5 ? P.glass : P.glassDark);
      px(cx - 9, top - 6, 6, 3, P.brass);
      px(cx - 9, top - 6, 6, 1, P.brassLight);
      px(cx + 5, top - 5, 4, 2, P.brassDark);
      break;
    case 1: // induction coil
      for (const dx of [-7, 2]) {
        for (let k = 0; k < 9; k++) px(cx + dx, top - 2 - k * 2, 6, 2, k % 2 ? P.copper : P.copperDark);
        px(cx + dx - 1, top - 21, 8, 2, P.brass);
        px(cx + dx + 2, top - 25, 2, 4, P.brassLight);
      }
      if (!broken) {
        px(cx - 2, top - 28, 2, 1, P.spark);
        px(cx, top - 29, 2, 1, P.spark);
        px(cx + 2, top - 28, 2, 1, P.spark);
      }
      break;
    case 2: // precision photometer
      px(cx - 3, top - 3, 6, 3, P.brassDark);
      px(cx - 1, top - 20, 3, 17, P.brass);
      px(cx - 1, top - 20, 1, 17, P.brassLight);
      px(cx - 6, top - 27, 12, 7, P.brassDark);
      px(cx - 5, top - 26, 10, 5, P.glassDark);
      px(cx - 4, top - 25, 4, 2, P.glass);
      break;
    case 180003:
    case 3: // current bridge
      px(cx - 9, top - 9, 18, 9, P.woodDark);
      px(cx - 9, top - 9, 18, 2, P.wood);
      for (const dx of [-6, 2]) {
        px(cx + dx, top - 6, 4, 4, P.paper);
        px(cx + dx + 1, top - 5, 2, 1, P.ink);
      }
      px(cx - 10, top - 14, 1, 5, P.copper);
      px(cx + 9, top - 14, 1, 5, P.copper);
      px(cx - 10, top - 15, 20, 1, P.copper);
      break;
    case 180005: case 190008: case 191509: case 193011: case 194604: case 196109:
    case 4: // twin spectrograph
      px(cx - 2, top - 8, 4, 8, P.steelDark);
      for (let i = 0; i < 14; i++) {
        px(cx - 12 + i, top - 10 - Math.floor(i / 2), 1, 3, P.brass);
        px(cx + i - 1, top - 17 + Math.floor(i / 2), 1, 3, P.brassDark);
      }
      px(cx - 13, top - 10, 2, 3, P.glass);
      px(cx + 12, top - 11, 2, 3, P.glass);
      break;
    case 180008: case 190005: case 193004: case 196105: case 197604: case 197605: case 200105:
    case instrument.BIO: // brass compound microscope
      px(cx - 8, top - 2, 16, 3, P.ink);
      px(cx + 4, top - 19, 4, 18, P.brassDark);
      px(cx + 4, top - 17, 1, 14, P.brassLight);
      px(cx - 4, top - 19, 11, 3, P.brass);
      px(cx - 6, top - 25, 5, 13, P.brass);
      px(cx - 5, top - 25, 1, 12, P.brassLight);
      px(cx - 7, top - 27, 7, 3, P.ink);
      px(cx - 5, top - 12, 3, 3, P.steel);
      px(cx - 9, top - 8, 15, 2, P.ink);
      px(cx - 7, top - 9, 7, 1, P.glass);
      px(cx - 5, top - 5, 6, 2, P.glassDark);
      px(cx + 3, top - 20, 5, 5, P.copper);
      px(cx + 4, top - 19, 3, 3, P.brassLight);
      break;
    case instrument.CHE: // inclined telescope and prism housing
      px(cx - 8, top - 2, 16, 3, P.steelDark);
      px(cx - 2, top - 12, 4, 11, P.brassDark);
      for (let i = 0; i < 11; i++) {
        px(cx - 1 + i, top - 12 - i, 5, 4, P.brass);
        px(cx - 1 + i, top - 12 - i, 1, 1, P.brassLight);
      }
      px(cx + 9, top - 24, 6, 4, P.ink);
      px(cx - 7, top - 15, 10, 8, P.brassDark);
      px(cx - 6, top - 14, 8, 4, P.glass);
      px(cx - 8, top - 11, 12, 1, P.ink);
      px(cx - 11, top - 8, 5, 3, P.steel);
      break;
    case instrument.MAT: // ruled sheet, sliding scales and cursor
      px(cx - 8, top - 10, 15, 11, P.paper);
      for (let i = 0; i < 3; i++) px(cx - 6, top - 9 + i * 2, 6 + i, 1, P.steel);
      px(cx - 12, top - 4, 22, 6, P.woodDark);
      px(cx - 11, top - 4, 20, 5, P.brassLight);
      px(cx - 7, top - 2, 20, 2, P.woodLight);
      for (let i = -10; i <= 8; i += 2) px(cx + i, top - 4, 1, i % 4 ? 1 : 2, P.ink);
      for (const x of [1, 5]) px(cx + x, top - 5, 1, 7, P.steelDark);
      px(cx + 3, top - 5, 1, 7, P.rust);
      break;
    case conductivityBridge: // slide-wire bridge, dial and electrolytic cell
      px(cx - 12, top - 3, 24, 4, P.woodDark);
      px(cx - 11, top - 4, 22, 1, P.woodLight);
      px(cx - 10, top - 6, 20, 2, P.steel);
      for (let i = -9; i <= 9; i += 3) px(cx + i, top - 6, 1, 1, P.ink);
      px(cx + 1, top - 9, 2, 4, P.brass);
      px(cx - 9, top - 17, 9, 9, P.brassDark);
      px(cx - 8, top - 16, 7, 7, P.paper);
      px(cx - 5, top - 15, 1, 4, P.rust);
      px(cx + 4, top - 16, 6, 10, P.glassDark);
      px(cx + 5, top - 14, 4, 7, P.glass);
      px(cx + 5, top - 19, 1, 6, P.copper);
      px(cx + 8, top - 19, 1, 6, P.copper);
      break;
    case instrument.MED: // glass reservoir and fine capillary on a stand
      px(cx - 9, top - 2, 18, 3, P.woodDark);
      px(cx - 7, top - 25, 2, 24, P.brass);
      px(cx - 6, top - 21, 10, 2, P.brassDark);
      px(cx - 2, top - 26, 7, 11, P.glassDark);
      px(cx - 1, top - 25, 5, 6, P.glass);
      px(cx - 1, top - 19, 5, 4, P.steelDark);
      px(cx, top - 15, 3, 9, P.glass);
      px(cx + 1, top - 15, 1, 9, P.steelDark);
      px(cx - 3, top - 8, 9, 6, P.glassDark);
      px(cx - 2, top - 6, 7, 3, P.steel);
      px(cx - 3, top - 8, 9, 1, P.paper);
      px(cx + 6, top - 11, 2, 9, P.copper);
      break;
    case kymograph: // recording drum with a tracing arm
      px(cx - 11, top - 2, 22, 3, P.woodDark);
      px(cx - 4, top - 24, 2, 23, P.brass);
      px(cx - 10, top - 21, 14, 17, P.steelDark);
      px(cx - 9, top - 19, 12, 13, P.paper);
      for (let x = 0; x < 12; x++)
        px(cx - 9 + x, top - 12 - [0, 1, 4, 1][x % 4], 1, 2, P.rust);
      px(cx + 8, top - 16, 2, 15, P.brass);
      px(cx + 1, top - 12, 9, 1, P.ink);
      break;
    case 180004: case 190003:
    case mirrorGalvanometer:
    case stringGalvanometer:
      px(cx - 10, top - 2, 20, 3, P.woodDark);
      px(cx - 8, top - 20, 16, 18, P.brassDark);
      px(cx - 6, top - 18, 12, 14, P.ink);
      for (const x of [-5, 2]) px(cx + x, top - 16, 3, 10, P.copper);
      px(cx, top - 24, 1, 20, P.brassLight);
      if (model === mirrorGalvanometer || model === 180004) px(cx - 2, top - 13, 5, 5, P.glass);
      else px(cx - 4, top - 23, 9, 3, P.steel);
      break;
    default: // family silhouettes, else the shared differential meter
      if (drawArt(px, model, cx, top, broken)) return true;
      px(cx - 8, top - 14, 16, 14, P.steelDark);
      px(cx - 8, top - 14, 16, 1, P.steel);
      px(cx - 6, top - 12, 12, 9, P.paper);
      for (let i = 0; i < 5; i++) px(cx - 1 + i, top - 4 - i * 2, 1, 2, P.rust);
      px(cx - 6, top - 3, 12, 1, P.ink);
      return false;
  }
  return true;
}

export type SceneDevice = { model: number; x: number; y: number; broken: boolean };
export function drawDevices(px: Paint, devices: SceneDevice[], g: Geometry) {
  [...devices]
    .sort((a, b) => a.x + a.y - b.x - b.y || a.x - b.x)
    .forEach((z) => {
      const [cx, cy] = g.tileCenter(z.x, z.y);
      drawDevice(px, z.model, cx, cy, z.broken);
    });
}

/* ---------- Institute building ---------- */

export const BUILDING = { w: 240, h: 120, ground: 104 };
/** Plot of each part: 0 is the main laboratory, 1 and 2 are the side wings. */
export const WINGS = [
  { x: 84, w: 72, h: 58 },
  { x: 14, w: 64, h: 40 },
  { x: 162, w: 64, h: 40 },
];

function windows(px: Paint, x: number, top: number, w: number, rows: number, lit: boolean) {
  for (let r = 0; r < rows; r++)
    for (let c = x + 6; c + 8 <= x + w - 4; c += 12) {
      px(c, top + 8 + r * 16, 7, 10, P.frame);
      px(c + 1, top + 9 + r * 16, 5, 8, lit ? P.brassLight : P.window);
      px(c + 3, top + 9 + r * 16, 1, 8, P.frame);
    }
}

function wing(px: Paint, x: number, w: number, h: number, brick: boolean, lit: boolean) {
  const g = BUILDING.ground,
    top = g - h;
  px(x, top, w, h, brick ? P.brick : P.stone);
  for (let y = top + 3; y < g; y += 4)
    for (let c = x + ((y >> 2) % 2) * 3; c < x + w; c += 6) px(c, y, 1, 1, brick ? P.brickDark : P.stoneDark);
  for (let i = 0; i < 10; i++) px(x - 3 + i, top - 1 - i, w + 6 - 2 * i, 1, i % 3 ? P.roof : P.roofLight);
  windows(px, x, top, w, Math.max(1, Math.floor((h - 10) / 16)), lit);
  px(x + w / 2 - 4, g - 12, 8, 12, P.woodDark);
  px(x + w / 2 - 3, g - 11, 6, 1, P.wood);
}

function scaffold(px: Paint, x: number, w: number, h: number) {
  const g = BUILDING.ground,
    top = g - h;
  px(x + 4, g - Math.floor(h / 2), w - 8, Math.floor(h / 2), P.stoneDark);
  for (let c = x; c <= x + w; c += 10) px(c, top, 1, h, P.woodLight);
  for (let y = top; y < g; y += 12) px(x, y, w + 1, 1, P.wood);
  for (let i = 0; i < Math.min(w, h); i += 2) px(x + i, top + i, 1, 1, P.woodDark);
}

/** Night sky, lawn and path; drawn once. */
export function drawGrounds(px: Paint) {
  px(0, 0, BUILDING.w, BUILDING.h, P.sky);
  for (let i = 0; i < 18; i++) px((i * 53) % BUILDING.w, ((i * 29) % 40) + 4, 1, 1, P.steel);
  px(0, BUILDING.ground, BUILDING.w, BUILDING.h - BUILDING.ground, P.grass);
  for (let c = 0; c < BUILDING.w; c += 5) px(c, BUILDING.ground, 2, 1, P.grassDark);
  px(116, BUILDING.ground, 8, BUILDING.h - BUILDING.ground, P.stoneDark);
}

export type WingState = "built" | "building" | "empty";
export function drawBuilding(px: Paint, states: WingState[], observatory = false) {
  states.forEach((s, i) => {
    const plot = WINGS[i];
    if (s === "built") wing(px, plot.x, plot.w, plot.h, i === 0, i === 0);
    else if (s === "building") scaffold(px, plot.x, plot.w, plot.h);
  });
  if (observatory) {
    const cx = WINGS[2].x + Math.floor(WINGS[2].w / 2);
    const base = BUILDING.ground - WINGS[2].h - 9;
    px(cx - 10, base - 4, 20, 5, P.steel);
    px(cx - 8, base - 8, 16, 4, P.window);
    px(cx - 5, base - 11, 10, 3, P.window);
    px(cx - 1, base - 11, 2, 11, P.frame);
  }
}
