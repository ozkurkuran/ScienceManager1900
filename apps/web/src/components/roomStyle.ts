import { PALETTE as P, type Paint } from "./pixel";

// Recolour the existing procedural layers by material, without interpolating pixels.
// year, shaded wall, lit wall, trim, highlight, instrument, floor
const eras = [
  [1900, "#5c3a24", "#9c6840", "#e2b866", "#f2c46b", "#c47838", "#344052"],
  [1920, "#7a5a3a", "#b89868", "#d8c8a0", "#e2b866", "#2a2a2a", "#4a4438"],
  [1945, "#7a8a94", "#96b0a0", "#b0aa96", "#e8e8e0", "#6ef082", "#1f4e79"],
  [1970, "#8a6a48", "#c8b890", "#d87a3a", "#e8e0c8", "#f0a030", "#3a5a7a"],
  [1995, "#8a9098", "#dcdcdc", "#1f4e79", "#f4f4f0", "#5fb4e8", "#2a3038"],
  [2027, "#303846", "#1f4e79", "#e2b866", "#a0f8ff", "#f07838", "#222a34"],
] as const;

// Skin and hair stay outside PALETTE so the era recolouring never tints faces.
export const SKIN = [
  "#f2d0b1",
  "#e3b48e",
  "#c99168",
  "#a8714a",
  "#7f5236",
  "#5b3a27",
] as const;
export const HAIR = [
  "#1d1915",
  "#3a2a1d",
  "#5c3f29",
  "#8c6a44",
  "#b87a3f",
  "#d8c07c",
] as const;
export const GREY_HAIR = "#a5a39d",
  WHITE_HAIR = "#e7e4dc";
const PEOPLE = [...SKIN, ...HAIR, GREY_HAIR, WHITE_HAIR];

export function roomStyle(year: number) {
  const [era, shade, lit, trim, bright, accent, floor] = eras.reduce(
    (last, next) => (year >= next[0] ? next : last),
    eras[0],
  );
  const colors = new Map<string, string>();
  function group(color: string, ...sources: string[]) {
    for (const source of sources) colors.set(source, color);
  }
  group(shade, P.wall, P.wood, P.steelDark, P.smoke);
  group(lit, P.wallDark, P.woodLight, P.steel, P.wainscotDark);
  group(trim, P.wallTrim, P.brass, P.glassDark, P.floorEdge);
  group(
    bright,
    P.woodTop,
    P.brassLight,
    P.window,
    P.glass,
    P.smokeLight,
    P.spark,
  );
  group(accent, P.copper, P.copperDark);
  group(floor, P.floorA, P.frame, P.brassDark);
  group(P.ink, P.floorB, P.floorSide, P.wainscot, P.woodDark);
  group(P.paper, P.windowLight);
  return {
    era,
    palette: [
      shade,
      lit,
      trim,
      bright,
      accent,
      floor,
      P.ink,
      P.paper,
      P.brass,
      P.rust,
      "#1f4e79",
      ...PEOPLE,
    ],
    paint:
      (px: Paint): Paint =>
      (x, y, w, h, c) =>
        px(
          Math.round(x),
          Math.round(y),
          Math.round(w),
          Math.round(h),
          colors.get(c) ?? c,
        ),
  };
}
