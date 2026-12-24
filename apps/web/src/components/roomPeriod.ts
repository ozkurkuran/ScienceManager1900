import type { ChapterGoal } from "../../../../packages/engine";
import { PALETTE as P, type Paint } from "./pixel";
import { TROPHY, type RoomLook } from "./roomLook";

/** Recolours walls and floor of the flat room; every other colour passes through. */
export function lookPaint(px: Paint, look: RoomLook): Paint {
  const wood = look.wains === "wood";
  const wains = wood ? "#6a4226" : look.wains === "none" ? look.wall : look.wains;
  const wainsDark = wood ? "#553419" : look.wains === "none" ? look.wallDark : look.wains;
  const colours = new Map<string, string>([
    [P.wall, look.wall],
    [P.wallDark, look.wallDark],
    [P.wallTrim, look.trim],
    [P.wainscot, wains],
    [P.wainscotDark, wainsDark],
    [P.floorA, look.floor[0]],
    [P.floorB, look.floor[1]],
    [P.floorEdge, look.floor[1]],
    [P.window, look.daylight < 2.5 ? "#9fb0b8" : "#cfe6ec"],
    [P.windowLight, look.sun],
  ]);
  return (x, y, w, h, c) => px(x, y, w, h, colours.get(c) ?? c);
}

type Shape = { n: number; tile: number; top: [number, number] | number[] };
/** Draws on a wall: `u` runs from the corner outwards, `v` upwards from the floor line. */
type Brush = (u: number, v: number, w: number, h: number, c: string) => void;

function brush(px: Paint, g: Shape, side: -1 | 1): Brush {
  const [cx, cy] = g.top;
  const half = (g.n * g.tile) / 2;
  return (u, v, w, h, c) => {
    for (let i = Math.round(u); i < Math.round(u + w); i++) {
      if (i < 1 || i > half) continue;
      px(cx + side * i, cy + Math.floor(i / 2) - Math.round(v) - Math.round(h), 1, Math.round(h), c);
    }
  };
}

const IRON = "#24282b";
const WALNUT = "#5b3a20";

function poster(b: Brush, look: RoomLook, u: number, v: number): void {
  const sheet = (paper: string) => {
    b(u, v, 13, 17, look.year < 1946 ? WALNUT : "#8a9096");
    b(u + 1, v + 1, 11, 15, paper);
  };
  switch (look.wallPiece) {
    case "telephone":
      b(u + 3, v, 7, 14, WALNUT);
      b(u + 4, v + 10, 2, 2, P.brass);
      b(u + 7, v + 10, 2, 2, P.brass);
      b(u + 5, v + 5, 3, 3, IRON);
      b(u + 10, v + 4, 2, 6, IRON);
      break;
    case "map":
      sheet("#d9cba0");
      for (const [x, y, w, h] of [[2, 9, 4, 4], [6, 3, 5, 5], [8, 10, 3, 4]]) b(u + x, v + y, w, h, "#a09f66");
      for (const [x, y] of [[3, 12], [5, 8], [6, 5], [9, 12]]) b(u + x, v + y, 1, 2, "#a3271c");
      break;
    case "deco":
      sheet("#143b46");
      for (let i = 0; i < 5; i++) b(u + 2 + i * 2, v + 8, 1, [4, 6, 8, 6, 4][i], i % 2 ? "#d9622c" : "#e6b84c");
      b(u + 4, v + 6, 5, 3, "#f4e6c0");
      b(u + 2, v + 3, 9, 1, "#e6b84c");
      break;
    case "dial":
      b(u, v + 2, 13, 13, "#2f3a36");
      for (const x of [1, 7]) {
        b(u + x, v + 8, 5, 5, "#f6f0dc");
        b(u + x + 2, v + 10, 1, 3, IRON);
        b(u + x + 1, v + 4, 2, 2, P.brass);
      }
      break;
    case "table":
      sheet("#f4efdc");
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 5; x++)
          if (y < 3 || x === 0 || x === 4) b(u + 2 + x * 2, v + 2 + y * 3, 1, 2, ["#d98a5a", "#5f9e70", "#5f86bc", "#c9a23c"][(x + y) % 4]);
      break;
    case "atom":
      sheet("#e4683a");
      b(u + 2, v + 8, 9, 1, "#fdf3dc");
      b(u + 6, v + 4, 1, 9, "#fdf3dc");
      b(u + 5, v + 7, 3, 3, "#1f5f6a");
      break;
    case "grid":
      sheet("#22170c");
      b(u + 4, v + 9, 5, 5, "#f7c04a");
      for (const y of [2, 4, 7]) b(u + 1, v + y, 11, 1, "#f08a2c");
      break;
    case "net":
      sheet("#f7f8f6");
      b(u + 3, v + 5, 7, 1, "#9fb4c4");
      b(u + 6, v + 5, 1, 7, "#9fb4c4");
      for (const [x, y, c] of [[2, 4, "#2563a8"], [9, 4, "#3d9a6a"], [5, 11, "#d9622c"]] as const) b(u + x, v + y, 3, 3, c);
      break;
    case "sky":
      sheet("#0c1738");
      b(u + 3, v + 6, 7, 4, "#8a5ad0");
      b(u + 5, v + 7, 3, 2, "#fff0d0");
      for (const [x, y] of [[2, 13], [9, 12], [3, 3], [10, 3]]) b(u + x, v + y, 1, 1, "#fff0d0");
      break;
    case "tools":
      b(u, v, 13, 17, "#8a6a40");
      b(u + 2, v + 6, 1, 8, "#c8ccd0");
      b(u + 1, v + 12, 3, 2, "#c8ccd0");
      b(u + 6, v + 9, 1, 6, "#c8ccd0");
      b(u + 5, v + 4, 3, 5, "#d9622c");
      b(u + 10, v + 5, 1, 9, "#3f6b3a");
      b(u + 9, v + 12, 3, 3, IRON);
      break;
    case "tide":
      b(u, v, 13, 17, "#8fd0d8");
      b(u + 1, v + 1, 11, 15, "#12283c");
      b(u + 6, v + 10, 4, 4, "#f4e6c0");
      for (const [y, c] of [[2, "#3fa7b5"], [4, "#6fc7cf"], [6, "#3fa7b5"]] as const) b(u + 1, v + y, 11, 1, c);
      break;
    case "shelf":
      b(u, v, 13, 1, WALNUT);
      b(u, v + 9, 13, 1, WALNUT);
      ["#7a2a26", "#2a4472", "#b8913e", "#2d5b33", "#5a3216", "#e8d8b0"].forEach((c, i) => {
        b(u + i * 2, v + 1, 1, 6 - (i % 3), c);
        b(u + 1 + i * 2, v + 10, 1, 4 + (i % 3), c);
      });
      break;
    case "none":
      break;
  }
}

function lamp(b: Brush, look: RoomLook, u: number, H: number): void {
  const top = H - 3;
  if (look.lamp === "gas") {
    b(u, top - 13, 1, 6, P.brassDark);
    b(u - 1, top - 9, 4, 1, P.brassDark);
    b(u + 1, top - 8, 4, 5, "#fff3cf");
    b(u + 2, top - 8, 2, 3, look.glow);
  } else if (look.lamp === "bulb") {
    b(u + 2, top - 6, 1, 6, IRON);
    b(u + 1, top - 9, 3, 3, look.glow);
  } else if (look.lamp === "globe") {
    b(u + 2, top - 3, 1, 3, P.brassDark);
    b(u, top - 8, 5, 5, "#fffaf0");
    b(u - 1, top - 7, 7, 3, look.glow);
  } else if (look.lamp === "ring") {
    b(u + 2, top - 4, 1, 4, "#8a9096");
    b(u - 3, top - 5, 11, 1, look.glow);
    b(u - 3, top - 8, 11, 1, look.glow);
    b(u - 4, top - 7, 1, 2, look.glow);
    b(u + 8, top - 7, 1, 2, look.glow);
  } else b(u - 7, top - 2, look.lamp === "tube" ? 20 : 15, look.lamp === "tube" ? 1 : 2, "#ffffff");
}

function furniture(b: Brush, look: RoomLook, u: number): void {
  const lights = (colours: readonly string[], v: number) => colours.forEach((c, i) => b(u + 2 + i * 2, v, 1, 1, c));
  switch (look.floorPiece) {
    case "stove":
      b(u + 2, 0, 8, 14, IRON);
      b(u + 1, 13, 10, 2, "#3a3f42");
      b(u + 4, 4, 4, 4, "#ff8a2e");
      b(u + 5, 15, 2, 19, IRON);
      break;
    case "crates":
      b(u, 0, 12, 8, "#8d7043");
      b(u, 4, 12, 1, "#5d482a");
      b(u + 2, 9, 9, 7, "#9a7c4c");
      b(u + 2, 12, 9, 1, "#5d482a");
      break;
    case "cabinet":
      b(u, 0, 12, 19, WALNUT);
      for (let i = 0; i < 4; i++) {
        b(u + 1, 2 + i * 4, 10, 3, "#8a5a34");
        b(u + 5, 3 + i * 4, 2, 1, P.brass);
      }
      break;
    case "radio":
      b(u, 0, 12, 14, WALNUT);
      b(u + 2, 14, 8, 3, WALNUT);
      b(u + 2, 8, 8, 6, "#cdb68a");
      for (const x of [4, 7]) b(u + x, 8, 1, 6, WALNUT);
      b(u + 3, 4, 6, 2, "#ffd98a");
      break;
    case "rack":
    case "server":
      b(u, 0, 12, 25, look.floorPiece === "rack" ? "#4e5a55" : "#22272e");
      for (let i = 0; i < 5; i++) {
        b(u + 1, 2 + i * 5, 10, 3, look.floorPiece === "rack" ? "#73827b" : "#39414c");
        b(u + 2, 3 + i * 5, 3, 1, look.floorPiece === "rack" ? "#efe9d6" : "#5ab4ff");
        b(u + 9, 3 + i * 5, 1, 1, look.floorPiece === "rack" ? "#ff6a3a" : "#5fd38d");
      }
      break;
    case "tape":
      b(u, 0, 12, 25, "#e7e2d3");
      b(u + 1, 11, 10, 13, "#26343b");
      for (const v of [12, 18]) {
        b(u + 3, v, 5, 5, "#d8dcdf");
        b(u + 5, v + 2, 1, 1, "#d9622c");
      }
      lights(["#ffb347", "#ff5a3a", "#8fe07a"], 8);
      b(u, 0, 12, 2, "#d9622c");
      break;
    case "terminal":
      b(u, 0, 12, 9, WALNUT);
      b(u + 1, 9, 10, 9, "#d9ceb0");
      b(u + 2, 11, 7, 6, "#0d1a10");
      for (const [v, w] of [[15, 5], [13, 3]]) b(u + 3, v, w, 1, "#69f08a");
      break;
    case "cooler":
      b(u + 2, 0, 7, 14, "#eceae2");
      b(u + 3, 14, 5, 7, "#8fc4e6");
      b(u + 4, 9, 3, 2, "#8a9098");
      break;
    case "planter":
      b(u, 0, 12, 24, "#7a5532");
      for (const v of [2, 9, 16]) {
        b(u + 1, v, 10, 2, "#c98a5a");
        b(u + 1, v + 2, 10, 3, "#3d6a3a");
        for (const x of [2, 5, 9]) b(u + x, v + 5, 1, 1, "#6d9a58");
      }
      break;
    case "arm":
      b(u + 1, 0, 9, 6, "#d5dbe0");
      b(u + 4, 6, 3, 9, "#e8ecf0");
      b(u + 3, 14, 5, 3, "#d9622c");
      b(u + 6, 16, 3, 6, "#e8ecf0");
      b(u + 8, 20, 4, 2, "#d9622c");
      b(u + 11, 16, 1, 4, IRON);
      break;
    case "tree":
      b(u + 2, 0, 8, 6, "#a5523c");
      b(u + 5, 6, 2, 8, WALNUT);
      b(u + 1, 13, 10, 7, "#4d7a42");
      b(u + 3, 20, 6, 4, "#6d9a58");
      b(u + 8, 16, 1, 1, "#ffb347");
      b(u + 3, 14, 1, 1, "#ffb347");
      break;
    case "none":
      break;
  }
}

const TROPHY_STEP = 5;
function trophies(b: Brush, goals: readonly ChapterGoal[], u: number, v: number, width: number): void {
  const shown = goals.slice(-Math.floor(width / TROPHY_STEP));
  if (!shown.length) return;
  b(u, v - 1, width, 1, WALNUT);
  shown.forEach((goal, i) => {
    const [shape, c] = TROPHY[goal];
    const x = u + 1 + i * TROPHY_STEP;
    b(x, v, 3, 1, IRON);
    if (shape === "obelisk") b(x + 1, v + 1, 1, 6, c);
    else if (shape === "book") {
      b(x, v + 1, 1, 5, c);
      b(x + 1, v + 1, 2, 4, "#2a4472");
    } else if (shape === "scales") {
      b(x + 1, v + 1, 1, 5, c);
      b(x, v + 4, 3, 1, c);
    } else {
      b(x + 1, v + 1, 1, 1, c);
      b(x, v + 2, 3, shape === "cup" ? 4 : 3, c);
    }
  });
}

/** Lamps, stove, radio, posters and trophies of a chapter along the two back walls. */
export function furnishFlat(px: Paint, g: Shape, look: RoomLook, goals: readonly ChapterGoal[], H: number): void {
  const left = brush(px, g, -1);
  const right = brush(px, g, 1);
  const half = (g.n * g.tile) / 2;
  const tall = H > 50;
  lamp(left, look, 29, H);
  lamp(right, look, tall ? 53 : 48, H);
  furniture(left, look, half - 13);
  poster(right, look, tall ? 50 : 47, tall ? 28 : 15);
  // Above the instruments that stand in the corner: the newest on the right wall, older ones on the left.
  const width = tall ? 13 : 19;
  const newest = Math.floor(width / TROPHY_STEP);
  trophies(right, goals, 2, tall ? 34 : 31, width);
  trophies(left, goals.slice(0, -newest), tall ? 41 : 8, tall ? 46 : 32, 20);
}
