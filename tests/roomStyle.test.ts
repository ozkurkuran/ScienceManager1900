import { geometry } from "../apps/web/src/ui/grafik/art";
import { expect, test } from "vitest";
import { drawRoom, drawDevices } from "../apps/web/src/components/pixel";
import { roomStyle } from "../apps/web/src/components/roomStyle";

test("room layers share the era, palette budget and art bounds", () => {
  const room = geometry(6);
  expect(room).toMatchObject({ w: 240, h: 184, top: [120, 72] });
  for (const year of [1900, 1920, 1945, 1970, 1995, 2027]) {
    const style = roomStyle(year);
    expect(style.era).toBe(year);
    if (year > 1900) expect(roomStyle(year - 1).era).toBeLessThan(year);
    const colors = new Set<string>();
    const paint = style.paint((x, y, w, h, c) => {
      if (x < 0 || y < 0 || x + w > room.w || y + h > room.h)
        throw Error("Out of bounds");
      colors.add(c);
    });
    drawRoom(paint, room);
    drawDevices(paint, [{ x: 0, y: 0, model: 1, broken: true }], room);
    expect(colors.size).toBeLessThanOrEqual(48);
  }
});
