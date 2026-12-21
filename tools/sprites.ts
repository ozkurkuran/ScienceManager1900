/** Export the exact procedural layers used by the browser. Run with npx tsx tools/sprites.ts [output]. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { crc32, deflateSync } from "node:zlib";
import {
  shell,
  apparatus,
  portrait,
  figure,
  geometry,
  atlas,
  facade,
  type State,
} from "../apps/web/src/ui/grafik/art";
import { roomStyle } from "../apps/web/src/components/roomStyle";
import type { Paint } from "../apps/web/src/components/pixel";
import { equipment, equipmentIds } from "../packages/content/equipment";
import { instruments } from "../packages/content/instruments";

const root = process.argv[2] ?? "scratch/sprites";
mkdirSync(root, { recursive: true });
const bytes = (...values: number[]) => Buffer.from(values);
function word(n: number) {
  const b = Buffer.alloc(2);
  b.writeUInt16LE(n);
  return b;
}
function dword(n: number) {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(n);
  return b;
}
function name(s: string) {
  return Buffer.concat([word(Buffer.byteLength(s)), Buffer.from(s)]);
}
function chunk(type: number, ...parts: Buffer[]) {
  const body = Buffer.concat(parts);
  return Buffer.concat([dword(body.length + 6), word(type), body]);
}
function pngBlock(key: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(key), data]);
  return Buffer.concat([
    dword(data.length).reverse(),
    body,
    dword(crc32(body)).reverse(),
  ]);
}
type Tag = { name: string; from: number; to: number; direction: "forward" };
function ase(w: number, h: number, frames: Buffer[], tags: Tag[]) {
  const header = Buffer.alloc(128);
  header.writeUInt16LE(0xa5e0, 4);
  header.writeUInt16LE(frames.length, 6);
  header.writeUInt16LE(w, 8);
  header.writeUInt16LE(h, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(1, 14);
  header.writeUInt16LE(200, 18);
  header[34] = header[35] = 1;
  const layer = chunk(
    0x2004,
    word(1),
    Buffer.alloc(10),
    bytes(255, 0, 0, 0),
    name("sprite"),
  );
  const tagChunk = chunk(
    0x2018,
    word(tags.length),
    Buffer.alloc(8),
    ...tags.flatMap((t) => [
      word(t.from),
      word(t.to),
      Buffer.alloc(13),
      name(t.name),
    ]),
  );
  const parts = frames.map((frame, i) => {
    const cel = chunk(
      0x2005,
      Buffer.alloc(6),
      bytes(255),
      word(2),
      Buffer.alloc(7),
      word(w),
      word(h),
      deflateSync(frame),
    );
    const body = i ? cel : Buffer.concat([layer, tagChunk, cel]);
    return Buffer.concat([
      dword(body.length + 16),
      word(0xf1fa),
      word(i ? 1 : 3),
      word(200),
      word(0),
      dword(i ? 1 : 3),
      body,
    ]);
  });
  const out = Buffer.concat([header, ...parts]);
  out.writeUInt32LE(out.length, 0);
  return out;
}
let count = 0;
for (const era of [1900, 1920, 1945, 1970, 1995, 2027]) {
  const style = roomStyle(era);
  function save(
    id: string,
    w: number,
    h: number,
    timeline: [string, number][],
    render: (px: Paint, status: string, index: number) => void,
    seed = 0,
  ) {
    const base = id + "_" + era + "_" + timeline[0][0];
    const frames: Buffer[] = [],
      frameTags: Tag[] = [],
      colors = new Set<string>();
    for (const [status, n] of timeline) {
      frameTags.push({
        name: status,
        from: frames.length,
        to: frames.length + n - 1,
        direction: "forward",
      });
      for (let i = 0; i < n; i++) {
        const rgba = Buffer.alloc(w * h * 4);
        render(
          style.paint((x, y, width, height, c) => {
            if (!style.palette.includes(c)) throw Error(base + " palette " + c);
            if (x < 0 || y < 0 || x + width > w || y + height > h)
              throw Error(base + " bounds " + [x, y, width, height]);
            colors.add(c);
            const fill = parseInt(c.slice(1) + "ff", 16);
            for (let dy = y; dy < y + height; dy++)
              for (let dx = x; dx < x + width; dx++)
                rgba.writeUInt32BE(fill, (dy * w + dx) * 4);
          }),
          status,
          i,
        );
        frames.push(rgba);
      }
    }
    if (colors.size > (w > 80 ? 48 : 16)) throw Error(base + " colour count");
    const width = w * frames.length,
      rows = [];
    for (let y = 0; y < h; y++)
      rows.push(
        bytes(0),
        ...frames.map((f) => f.subarray(y * w * 4, (y + 1) * w * 4)),
      );
    const path = join(root, base);
    writeFileSync(
      path + ".png",
      Buffer.concat([
        bytes(137, 80, 78, 71, 13, 10, 26, 10),
        pngBlock(
          "IHDR",
          Buffer.concat([
            dword(width).reverse(),
            dword(h).reverse(),
            bytes(8, 6, 0, 0, 0),
          ]),
        ),
        pngBlock("IDAT", deflateSync(Buffer.concat(rows))),
        pngBlock("IEND", bytes()),
      ]),
    );
    writeFileSync(path + ".aseprite", ase(w, h, frames, frameTags));
    const metadata = {
      frames: frames.map((_, i) => ({
        filename: base + "_" + i,
        frame: { x: i * w, y: 0, w, h },
        duration: 200,
        rotated: false,
        trimmed: false,
        sourceSize: { w, h },
        spriteSourceSize: { x: 0, y: 0, w, h },
      })),
      meta: {
        app: "ScienceManager1900",
        version: "1.3.0",
        image: base + ".png",
        format: "RGBA8888",
        size: { w: width, h },
        scale: "1",
        frameTags,
        era,
        seed,
        producer: "ui/grafik/art.ts",
        prompt: "Deterministic " + id + " pixel layer for " + era,
        edits: [],
        license:
          "ScienceManager1900 project asset, no separate licence granted",
      },
    };
    writeFileSync(path + ".json", JSON.stringify(metadata));
    count++;
  }
  for (const size of [4, 5, 6]) {
    const g = geometry(size);
    save("oda_lab" + size, g.w, g.h, [["bosta", 1]], (px) => shell(px, g, era));
  }
  save("harita_atlas", 240, 120, [["bosta", 1]], atlas);
  for (const level of [0, 1, 2])
    save(
      "bina_kanat" + level,
      360,
      225,
      level === 2
        ? [["bosta", 1]]
        : [
            ["bosta", 1],
            ["insaat", 1],
          ],
      (px, s) => facade(px, level, s === "insaat", era),
    );
  for (let id = 0; id < 8; id++) {
    save(
      "figur_kisi" + id,
      12,
      20,
      [["bosta", 1]],
      (px) => figure(px, era, 6, 20, id),
      id,
    );
    save(
      "portre_kisi" + id,
      24,
      32,
      [["bosta", 1]],
      (px) => portrait(px, era, id, 0),
      id,
    );
  }
  const end =
    (
      { 1900: 1919, 1920: 1944, 1945: 1969, 1970: 1994, 1995: 2026 } as Record<
        number,
        number
      >
    )[era] ?? 2100;
  for (const model of new Set([
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    ...Object.keys(instruments).map(Number),
    ...equipmentIds,
  ])) {
    if ((equipment[model]?.year ?? instruments[model]?.since ?? 1900) > end)
      continue;
    save(
      "cihaz_model" + model,
      48,
      48,
      [
        ["bosta", 1],
        ["calisiyor", 6],
        ["ariza", 4],
        ["kalibrasyon", 1],
      ],
      (px, s, i) => apparatus(px, era, model, s as State, 24, 40, i),
      model,
    );
  }
}
console.log(count + " sprites exported");
