import { feet, type Pose } from "./walkers";
import { member } from "../../../../../packages/engine";
import {
  PALETTE as P,
  drawDevice,
  diamond,
  hasDeviceShape,
  type Paint,
  labGeometry,
} from "../../components/pixel";
import {
  GREY_HAIR,
  HAIR,
  SKIN,
  WHITE_HAIR,
  roomStyle,
} from "../../components/roomStyle";
import type { Lab } from "../../../../../packages/contracts";

export { HAIR, SKIN };
// Stable per-person slots, shared by the portrait and the lab figure.
const slot = (id: number, n: number, k: number) =>
  (Math.imul((id + 13) ^ k, 2654435761) >>> 0) % n;
export const skinOf = (id: number) => slot(id, SKIN.length, 3);
export const hairOf = (id: number) => HAIR[slot(id, HAIR.length, 5)];

const ERAS = [1900, 1920, 1945, 1970, 1995, 2027] as const;
/** Era in which a catalogue model appears; catalogue ids carry the year (191502 → 1915). */
export function modelEra(model: number): number {
  const year = model >= 100000 ? Math.floor(model / 100) : 1900;
  return ERAS.reduce<number>((last, e) => (year >= e ? e : last), ERAS[0]);
}

export function geometry(n: number) {
  const g = labGeometry(n);
  return {
    ...g,
    top: [24 + 16 * n, 72] as [number, number],
    w: n * 32 + 48,
    h: n * 16 + 88,
    tileCenter: (x: number, y: number): [number, number] => [
      24 + 16 * n + (x - y) * 16,
      80 + (x + y) * 8,
    ],
  };
}
type Room = ReturnType<typeof geometry>;
export function shell(px: Paint, g: Room, era: number) {
  const [cx, cy] = g.top;
  for (const side of [-1, 1])
    for (let i = 0; i < g.n * 16; i++) {
      const x = cx + (side === 1 ? i : -i - 1),
        y = cy + (i >> 1);
      px(x, y - 64, 1, 64, side < 0 ? P.wall : P.wallDark);
      px(x, y - 64, 1, 2, P.wallTrim);
      px(x, y - 18, 1, 18, side < 0 ? P.wainscot : P.wainscotDark);
      px(x, y - 19, 1, 2, P.wallTrim);
      if (era < 1945 && i % 8 === 0) px(x, y - 16, 1, 16, P.woodDark);
      if (era >= 1945 && i % 16 === 0) px(x, y - 61, 1, 42, P.wallTrim);
      if (side === 1 && i > 15 && i < 47) {
        px(x, y - 57, 1, 25, P.frame);
        if (i % 10) {
          px(x, y - 55, 1, 20, P.window);
          px(x, y - 46, 1, 2, P.frame);
        }
      }
      if (side < 0 && i > 6 && i < 38) {
        px(x, y - 54, 1, 22, P.woodTop);
        if (i > 8 && i < 36) px(x, y - 52, 1, 18, era < 1995 ? P.ink : P.paper);
        if (i > 10 && i < 33 && i % 7 > 1)
          px(x, y - 48 + (i % 3), 1, 1, P.wallTrim);
      }
      if (side < 0 && i > 40 && i < 63) {
        px(x, y - 34, 1, 3, P.woodDark);
        if (i % 6 < 4) px(x, y - 40, 1, 6, i % 12 < 6 ? P.glass : P.copper);
        if (i % 6 === 2) px(x, y - 42, 1, 3, P.glass);
      }
      if (era >= 1945 && i > 8 && i < 48)
        px(x, y - 61, 1, era >= 1995 ? 3 : 1, P.windowLight);
      if (era < 1945 && i >= 5 && i < 12) {
        px(x, y - 49, 1, 9, P.brassDark);
        px(x, y - 48, 1, 6, P.windowLight);
        if (i === 8) px(x, y - 55, 1, 6, P.ink);
      }
    }
  for (let y = 0; y < g.n; y++)
    for (let x = 0; x < g.n; x++) {
      const [a, b] = g.tileCenter(x, y);
      diamond(px, a, b + 4, 16, P.woodDark);
      diamond(px, a, b, 16, (x + y) % 2 ? P.floorA : P.floorB, P.floorEdge);
      if (era === 1920)
        for (const dx of [-6, 0, 6]) px(a + dx, b - 2, 1, 4, P.wall);
      if (era === 2027) px(a - 1, b, 2, 1, P.glass);
    }
}
export type State = "bosta" | "calisiyor" | "ariza" | "kalibrasyon";
export function apparatus(
  px: Paint,
  era: number,
  model: number,
  state: State,
  x: number,
  y: number,
  frame: number,
) {
  // The silhouette belongs to the model, not to the current year: an instrument
  // keeps its shape as the decades pass and only the room palette changes.
  const shapeEra = modelEra(model);
  if (hasDeviceShape(model) || shapeEra === 1900)
    drawDevice(
      (a, b, w, h, c) => {
        if (c === P.spark && state !== "calisiyor") return;
        px(a, Math.max(b, y - 40), w, h, c);
      },
      model,
      x,
      y,
      false,
    );
  else {
    era = shapeEra;
    const width = era === 1920 ? 10 : 13;
    px(x - width, y - 12, width * 2, 12, P.woodDark);
    px(x, y - 12, width, 11, P.wood);
    diamond(px, x, y - 12, width === 10 ? 10 : 14, P.woodTop, P.woodLight);
    const height = era === 1945 ? 23 : era === 1970 ? 17 : 13;
    px(x - 9, y - 12 - height, 18, height, P.frame);
    px(x - 8, y - 11 - height, 16, height - 2, era === 1920 ? P.ink : P.steel);
    if (era === 1920) {
      for (const dx of [-5, 3]) {
        px(x + dx, y - 23, 5, 5, P.paper);
        px(x + dx + 2, y - 21, 1, 3, P.ink);
      }
      px(x - 6, y - 16, 12, 1, P.brass);
    } else if (era === 1945) {
      for (let i = 0; i < 3; i++) {
        px(x - 7, y - 33 + i * 6, 14, 5, P.frame);
        px(x - 5, y - 32 + i * 6, 6, 2, P.copper);
      }
    } else if (era === 1970) {
      px(x - 6, y - 27, 12, 10, P.frame);
      px(x - 5, y - 23, 10, 1, P.copper);
    } else if (era === 1995) {
      px(x - 2, y - 28, 4, 7, P.frame);
      px(x - 10, y - 35, 20, 11, P.ink);
      px(x - 9, y - 34, 18, 9, P.copper);
    } else {
      px(x - 1, y - 37, 2, 19, P.brass);
      for (let i = 0; i < 4; i++)
        diamond(px, x, y - 35 + i * 5, 8 - i * 2, P.brass, P.woodDark);
    }
    for (let i = 0; i <= model % 4; i++)
      px(x - 6 + i * 4, y - 15, 2, 2, P.brass);
    // Models of one generation still differ: a side dial or a sample tube.
    const variant = Math.floor(model / 4) % 3;
    if (variant === 1) {
      px(x + width - 5, y - 10, 4, 4, P.paper);
      px(x + width - 3, y - 9, 1, 2, P.ink);
    } else if (variant === 2) {
      px(x - width + 1, y - 20, 3, 8, P.glassDark);
      px(x - width + 2, y - 19, 1, 6, P.glass);
    }
  }
  if (state === "ariza") {
    px(x - 10, y - 12, 20, 3, P.rust);
    px(x + 3, y - 33 - frame, 4, 3, P.smoke);
    px(x + 5, y - 37 - frame, 3, 2, P.smokeLight);
  } else if (state === "calisiyor") {
    px(x - 7, y - 11, 14, 4, P.frame);
    px(x - 5 + frame * 2, y - 10, 2, 2, P.windowLight);
  } else if (state === "kalibrasyon") {
    px(x - 6, y - 12, 12, 5, P.paper);
    for (let i = 0; i < 5; i++)
      px(x - 5 + i * 2, y - 12, 1, i === 2 ? 4 : 2, P.ink);
  }
}
export function figure(
  px: Paint,
  era: number,
  x: number,
  y: number,
  i: number,
  pose?: Pose,
) {
  const coat =
    era < 1945
      ? P.frame
      : era === 1970
        ? P.copper
        : era >= 2027
          ? P.floorA
          : P.paper;
  const skin = SKIN[skinOf(i)],
    hair = hairOf(i);
  px(x - 3, y - 19, 6, 6, skin);
  px(x - 3, y - 20, 6, 2 + (i % 2), hair);
  px(x - 3, y - 18, 1, 4, hair);
  px(x + 1, y - 16, 1, 1, P.ink);
  px(x - 4, y - 13, 8, era >= 1945 && era < 1970 ? 11 : 8, coat);
  const stride = pose?.activity === "walk" ? (pose.step % 4 < 2 ? 1 : -1) : 0;
  px(x - 3 - stride, y - 5, 2, 5, P.ink);
  px(x + 1 + stride, y - 5, 2, 5, P.ink);
  px(x - 5, y - 12, 2, 6, coat);
  const reach =
    pose &&
    (((pose.activity === "work" || pose.activity === "visit") &&
      pose.step % 10 < 5) ||
      (pose.peer !== undefined && pose.step % 24 < 4));
  if (reach) {
    px(x + 4, y - 12, 4, 2, coat);
    px(x + 8, y - 12, 2, 2, skin);
    px(x + 9, y - 16, 1, 4, P.steel);
  } else {
    px(x + 4, y - 12, 2, 6, coat);
    px(x + 4, y - 7, 2, 2, skin);
  }
  if (era < 1945) {
    px(x - 2, y - 13, 4, 2, P.paper);
    px(x, y - 11, 1, 4, era === 1900 ? P.brass : P.wood);
  } else if (era === 1945) px(x, y - 12, 1, 6, P.frame);
  else if (era === 1970) px(x - 2, y - 17, 6, 1, P.frame);
  else {
    px(x - 4, y - 14, 8, 2, P.copper);
    px(x - 2, y - 10, 2, 2, P.brass);
  }
}
export function occupants(
  raw: Paint,
  lab: Lab,
  g: Room,
  year: number,
  states: State[],
  frame: number,
  poses?: Pose[],
) {
  const style = roomStyle(year),
    px = style.paint(raw);
  const layers: { y: number; paint: () => void }[] = [];
  lab.devices.forEach((z, i) => {
    const [x, y] = g.tileCenter(z.x, z.y);
    layers.push({
      y,
      paint: () =>
        apparatus(
          px,
          style.era,
          z.model,
          states[i],
          x,
          y,
          frame % (states[i] === "ariza" ? 4 : 6),
        ),
    });
  });
  const calibrations = states.flatMap((s, i) =>
    s === "kalibrasyon" ? [lab.devices[i]] : [],
  );
  if (poses) {
    for (const id of lab.staff) {
      const desk = member(lab.institute, id).desk;
      if (!desk) continue;
      const [x, y] = g.tileCenter(desk.x, desk.y);
      layers.push({
        y: y - 1,
        paint: () => {
          px(x - 10, y - 8, 2, 8, P.woodDark);
          px(x + 8, y - 8, 2, 8, P.woodDark);
          px(x - 11, y - 9, 22, 6, P.wood);
          px(x - 11, y - 10, 22, 3, P.woodTop);
          px(x + 3, y - 11, 6, 3, P.paper);
          px(x - 8, y - 13, 3, 4, P.ink);
        },
      });
    }
    for (const p of poses) {
      const [x, y] = feet(p, g.tileCenter);
      const bob =
        p.activity === "walk"
          ? p.step % 2
          : p.activity === "rest"
            ? 3
            : Number(p.step % 22 > 18);
      layers.push({
        y,
        paint: () => figure(px, style.era, x, y + bob, p.id, p),
      });
    }
  } else
    lab.staff.forEach((id, i) => {
      const row = Math.floor(i / (2 * g.n)),
        col = i % (2 * g.n);
      const left = col < g.n,
        k = col % g.n;
      const [a, b] = left ? g.tileCenter(0, k) : g.tileCenter(k, 0);
      const z = calibrations[i];
      const [x, y] = z
        ? g.tileCenter(z.x, z.y)
        : [a + (left ? -11 : 11), b + row * 12 - 2];
      if (z) {
        layers.push({
          y: y + 1,
          paint: () => {
            figure(px, style.era, x - 13, y + 1, id);
            px(x - 9, y - 6, 6, 1, P.steel);
            px(x - 4, y - 7, 1, 3, P.steel);
          },
        });
        return;
      }
      layers.push({ y, paint: () => figure(px, style.era, x, y, id) });
    });
  layers.sort((a, b) => a.y - b.y).forEach((l) => l.paint());
}
// A small equirectangular atlas. Markers and lettering belong to the UI.
export function atlas(px: Paint) {
  const land = [
    [
      [8, 19],
      [35, 8],
      [74, 12],
      [63, 28],
      [50, 45],
      [52, 55],
      [63, 61],
      [46, 55],
      [26, 31],
      [12, 32],
    ],
    [
      [61, 57],
      [83, 65],
      [79, 78],
      [66, 98],
      [65, 85],
      [57, 69],
    ],
    [
      [74, 7],
      [110, 4],
      [94, 21],
      [80, 24],
    ],
    [
      [110, 39],
      [134, 37],
      [154, 56],
      [143, 65],
      [139, 80],
      [129, 84],
      [121, 65],
      [111, 62],
      [105, 51],
    ],
    [
      [112, 31],
      [127, 13],
      [160, 9],
      [209, 13],
      [236, 20],
      [218, 28],
      [207, 23],
      [197, 44],
      [185, 50],
      [187, 63],
      [175, 51],
      [171, 44],
      [162, 58],
      [152, 38],
      [149, 49],
      [141, 37],
      [131, 31],
      [122, 38],
      [112, 36],
    ],
    [
      [192, 75],
      [205, 67],
      [215, 73],
      [220, 83],
      [207, 89],
      [201, 82],
      [191, 84],
    ],
    [
      [184, 60],
      [194, 61],
      [199, 66],
      [186, 64],
    ],
    [
      [8, 112],
      [67, 108],
      [97, 112],
      [136, 107],
      [188, 110],
      [225, 106],
      [240, 113],
      [240, 120],
      [0, 120],
    ],
  ];
  px(0, 0, 240, 120, P.ink);
  for (const poly of land)
    for (let y = 0; y < 120; y++) {
      const hits: number[] = [];
      poly.forEach(([x1, y1], i) => {
        const [x2, y2] = poly[(i + 1) % poly.length];
        if (y1 > y !== y2 > y)
          hits.push(Math.round(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)));
      });
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2) {
        const x = hits[i],
          w = hits[i + 1] - x;
        if (w > 0) {
          px(x, y, w, 1, P.brass);
          if (w > 2) px(x + 1, y, w - 2, 1, P.wallDark);
        }
      }
    }
}
export function portrait(px: Paint, era: number, id: number, years: number) {
  // Stable slots are independent of skill, workload and research field.
  const part = (n: number, slot: number) =>
    (Math.imul((id + 13) ^ slot, 2654435761) >>> 0) % n;
  const tone = skinOf(id),
    skin = SKIN[tone],
    shade = SKIN[Math.min(SKIN.length - 1, tone + 2)];
  const hair = years >= 45 ? WHITE_HAIR : years >= 25 ? GREY_HAIR : hairOf(id);
  const style = part(10, 10),
    shape = part(4, 21),
    width = 6 + (shape % 2);
  const clothes = [P.frame, P.ink, P.wall, P.floorA][part(4, 7)];
  const bg = [P.wallDark, P.wall, P.floorA][part(3, 8)];
  px(0, 0, 24, 32, bg);
  px(4, 7, 16, 9 + part(4, 2) * 2, hair);
  px(2, 23, 20, 9, era >= 1945 && era < 1970 ? P.paper : clothes);
  px(5, 21, 14, 3, clothes);
  px(10, 18, 4, 6, skin);
  px(12 - width, 6, width * 2, 12, skin);
  px(13 - width, 18, width * 2 - 2, 2 + Number(shape > 1), skin);
  const eye = 11 + (part(6, 9) % 2);
  for (const x of [8, 14]) {
    px(x, eye, 2, 1, P.ink);
    px(x - 1, eye - 2, 3, 1, hair);
  }
  const nose = part(6, 4);
  px(11 + (nose % 2), 13, 1, 1 + (nose % 3), shade);
  px(10, 17, 3 + (nose % 3), 1, P.ink);
  if (style !== 0) {
    px(5, 4, 14, years > 35 ? 2 : 4, hair);
    px(5 + style, 6, 3, 2 + (style % 3), hair);
  }
  if (style === 3) px(15, 1, 5, 5, hair);
  const beard = part(5, 13);
  if (beard) px(9, 16, 6, 1, hair);
  if (beard > 1) px(8, 19, 8, beard - 1, hair);
  const glasses = part(4, 17);
  if (glasses) {
    const rim = era < 1920 ? P.brass : P.frame;
    for (const x of [6, 13]) {
      px(x, eye - 1, 6, 1, rim);
      px(x, eye + 2, 6, 1, rim);
      px(x, eye, 1, 2, rim);
      px(x + 5, eye, 1, 2, rim);
    }
    px(12, eye, 1, 1, rim);
  }
  if (era < 1970) {
    px(7, 22, 3, 3, P.paper);
    px(14, 22, 3, 3, P.paper);
    px(11, 24, 2, 8, era === 1900 ? P.brass : P.ink);
  } else if (era === 1970) px(7, 23, 10, 3, P.copper);
  else if (era === 1995) px(10, 24, 4, 8, P.paper);
  else px(7, 23, 10, 1, P.glass);
  if (part(4, 22) === 1) px(16, 26, 2, 2, P.brass);
}

export function facade(
  px: Paint,
  level: number,
  building: boolean,
  era: number,
) {
  px(9, 190, 342, 4, P.woodDark);
  for (const [i, x, w, h] of [
    [1, 14, 91, 84],
    [2, 255, 91, 84],
    [0, 105, 150, 121],
  ]) {
    const top = 190 - h;
    if (i > level) {
      if (i === level + 1 && building) {
        px(x, 157, w, 33, P.wall);
        for (let a = 0; a < w; a += 15) px(x + a, top, 2, h, P.brass);
        for (let b = 0; b < h; b += 13) px(x, top + b, w, 2, P.woodLight);
      }
      continue;
    }
    px(x, top, w, h, P.wall);
    px(x + 5, top, w - 9, h, P.wallDark);
    px(x, top, w, 5, P.woodTop);
    px(x, 185, w, 5, P.woodDark);
    if (era < 1945) {
      for (let a = 0; a < w; a++) {
        const rise = Math.floor(Math.min(a, w - a) / 3);
        px(x + a, top - rise, 1, rise, P.woodDark);
        px(x + a, top - rise, 1, 2, P.brass);
      }
    } else px(x - 2, top - 6, w + 4, 7, P.steelDark);
    for (let row = top + 12; row < 165; row += 34)
      for (let a = x + 11; a < x + w - 14; a += 22) {
        px(a, row, 15, 23, P.frame);
        px(a + 2, row + 2, 11, 18, P.window);
        px(a + 7, row, 1, 20, P.woodDark);
        px(a, row + 10, 15, 1, P.woodDark);
      }
  }
  px(159, 148, 42, 42, P.frame);
  px(164, 152, 32, 38, P.woodDark);
  px(179, 152, 2, 38, P.brass);
  for (const x of [148, 203]) px(x, 144, 9, 46, P.paper);
  px(140, 140, 80, 6, P.woodTop);
  for (let i = 0; i < 4; i++)
    px(142 - i * 4, 190 + i * 3, 76 + i * 8, 3, i % 2 ? P.wall : P.woodTop);
}
