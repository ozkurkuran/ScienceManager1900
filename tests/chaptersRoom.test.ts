import { expect, test } from "vitest";
import { chapterGoals, chapterYears } from "../packages/engine";
import { drawRoom, labGeometry, type Paint } from "../apps/web/src/components/pixel";
import { roomLook, ROOM_LOOKS, TROPHY } from "../apps/web/src/components/roomLook";
import { furnishFlat, lookPaint } from "../apps/web/src/components/roomPeriod";
import { geometry } from "../apps/web/src/ui/grafik/art";

const pixels = (year: number, goals = chapterGoals.slice(0, 0)) => {
  const room = labGeometry(4);
  const map = new Map<string, string>();
  const px: Paint = (x, y, w, h, c) => {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) map.set(`${x + i},${y + j}`, c);
  };
  const look = roomLook(year);
  drawRoom(lookPaint(px, look), room);
  furnishFlat(px, room, look, goals, 42);
  return map;
};
const changed = (a: Map<string, string>, b: Map<string, string>) =>
  [...a].filter(([at, colour]) => b.get(at) !== colour).length / a.size;

test("each chapter has its own room", () => {
  expect(ROOM_LOOKS.map((l) => l.year)).toEqual(chapterYears.map(([from]) => from));
  chapterYears.slice(1).forEach(([from]) => {
    expect(roomLook(from - 1).year).toBeLessThan(from);
    expect(changed(pixels(from - 1), pixels(from))).toBeGreaterThan(0.5);
  });
});

test("gas light gives way to electric light in the first decades", () => {
  expect([1905, 1918, 1927, 1950, 1995].map((y) => roomLook(y).lamp)).toEqual(["gas", "bulb", "globe", "tube", "panel"]);
});

test("a trophy shows in the flat room", () => {
  const before = pixels(1927);
  const after = pixels(1927, ["prize"]);
  expect([...after].some(([at, c]) => c === TROPHY.prize[1] && before.get(at) !== c)).toBe(true);
});

test("furniture stays inside both flat scenes at every size", () => {
  for (const [g, wall] of [4, 5, 6, 7, 8].flatMap((n) => [[labGeometry(n), 42] as const, [geometry(n), 64] as const]))
    for (const look of ROOM_LOOKS)
      furnishFlat(
        (x, y, w, h) => {
          if (x < 0 || y < 0 || x + w > g.w || y + h > g.h) throw Error(`${look.year}: ${x},${y}`);
        },
        g,
        look,
        chapterGoals,
        wall,
      );
});
