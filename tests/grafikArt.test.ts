import { expect, test } from "vitest";
import {
  SKIN,
  HAIR,
  apparatus,
  figure,
  modelEra,
  portrait,
  skinOf,
} from "../apps/web/src/ui/grafik/art";
import { roomStyle } from "../apps/web/src/components/roomStyle";
import type { Paint } from "../apps/web/src/components/pixel";

const ERAS = [1900, 1920, 1945, 1970, 1995, 2027];

/** Renders into a sparse pixel map so tests can read single pixels. */
function render(draw: (px: Paint) => void) {
  const pixels = new Map<string, string>();
  const shapes: string[] = [];
  draw((x, y, w, h, c) => {
    shapes.push([x, y, w, h].join(","));
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++) pixels.set(x + i + "," + (y + j), c);
  });
  return { pixels, shapes };
}

test("era recolouring never changes skin or hair", () => {
  for (const year of ERAS) {
    const { paint } = roomStyle(year);
    const out: string[] = [];
    const px = paint((_x, _y, _w, _h, c) => out.push(c));
    for (const c of [...SKIN, ...HAIR]) px(0, 0, 1, 1, c);
    expect(out).toEqual([...SKIN, ...HAIR]);
  }
});

test("a scientist keeps one skin tone in every era, portrait and figure", () => {
  for (const id of [0, 1, 5, 17, 42]) {
    const tone = SKIN[skinOf(id)];
    for (const year of ERAS) {
      const style = roomStyle(year);
      const face = render((px) => portrait(style.paint(px), style.era, id, 0));
      expect(face.pixels.get("12,9")).toBe(tone);
      const body = render((px) => figure(style.paint(px), style.era, 6, 20, id));
      expect(body.pixels.get("6,4")).toBe(tone);
    }
  }
});

test("an instrument keeps its silhouette as the decades pass", () => {
  for (const model of [0, 1, 180003, 194609, 199109, 201103]) {
    const outline = (year: number) =>
      render((px) =>
        apparatus(roomStyle(year).paint(px), roomStyle(year).era, model, "bosta", 24, 40, 0),
      ).shapes.join(";");
    const first = outline(Math.max(1900, modelEra(model)));
    for (const year of ERAS.filter((y) => y >= modelEra(model)))
      expect(outline(year)).toBe(first);
  }
});

test("instruments from different generations differ in the same room", () => {
  const style = roomStyle(1995);
  const outlines = new Set(
    [0, 180003, 193003, 194609, 197603, 199109, 201103].map((model) =>
      render((px) => apparatus(style.paint(px), style.era, model, "bosta", 24, 40, 0)).shapes.join(";"),
    ),
  );
  expect(outlines.size).toBe(7);
});

test("catalogue ids map to the generation they were introduced in", () => {
  expect(modelEra(0)).toBe(1900);
  expect(modelEra(180003)).toBe(1900);
  expect(modelEra(191502)).toBe(1900);
  expect(modelEra(193003)).toBe(1920);
  expect(modelEra(194609)).toBe(1945);
  expect(modelEra(199109)).toBe(1970);
  expect(modelEra(201103)).toBe(1995);
});
