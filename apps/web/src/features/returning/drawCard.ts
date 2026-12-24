import type { CardData } from "./card";

export type Shape = "wide" | "tall";
export const SIZE: Record<Shape, [number, number]> = { wide: [1200, 630], tall: [1080, 1350] };

const INK = "#2b2118";
const SOFT = "#6b5a44";
const PAPER = "#f3e9d2";
const BRASS = "#a87a33";
const RUST = "#9a4522";
const SERIF = '"Source Serif 4", Georgia, serif';
const SANS = '"IBM Plex Sans", system-ui, sans-serif';

type Ctx = CanvasRenderingContext2D;
type Font = { size: number; family?: string; weight?: number };
const setFont = (c: Ctx, { size, family = SANS, weight = 400 }: Font) => {
  c.font = `${weight} ${size}px ${family}`;
};
/** Shrinks the text until it fits, then cuts it with an ellipsis. Returns the size used. */
function fitText(c: Ctx, text: string, x: number, y: number, width: number, font: Font, least = font.size * 0.55) {
  let size = font.size;
  setFont(c, font);
  while (size > least && c.measureText(text).width > width) setFont(c, { ...font, size: --size });
  let shown = text;
  while (shown.length > 1 && c.measureText(shown).width > width) shown = shown.slice(0, -2).trimEnd() + "…";
  c.fillText(shown, x, y);
  return size;
}

/** Aged sheet: a warm vignette, faint ledger rules and an engraved double frame. */
function sheet(c: Ctx, w: number, h: number) {
  c.fillStyle = PAPER;
  c.fillRect(0, 0, w, h);
  const glow = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) / 3, w / 2, h / 2, Math.max(w, h) * 0.7);
  glow.addColorStop(0, "rgba(255,250,235,0.75)");
  glow.addColorStop(1, "rgba(150,108,54,0.28)");
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(168,122,51,0.13)";
  c.lineWidth = 1;
  for (let y = 60; y < h - 40; y += 26) {
    c.beginPath();
    c.moveTo(44, y + 0.5);
    c.lineTo(w - 44, y + 0.5);
    c.stroke();
  }
  c.strokeStyle = BRASS;
  c.lineWidth = 5;
  c.strokeRect(22, 22, w - 44, h - 44);
  c.lineWidth = 1.5;
  c.strokeRect(33, 33, w - 66, h - 66);
  for (const [x, y] of [[33, 33], [w - 33, 33], [33, h - 33], [w - 33, h - 33]]) {
    c.fillStyle = PAPER;
    c.fillRect(x - 9, y - 9, 18, 18);
    c.strokeRect(x - 9, y - 9, 18, 18);
    c.fillStyle = BRASS;
    c.fillRect(x - 3.5, y - 3.5, 7, 7);
  }
}

/** Wax seal with the initial of the field or the number of the week. */
function waxSeal(c: Ctx, x: number, y: number, r: number, text: string) {
  c.translate(x, y);
  c.rotate(-0.14);
  c.beginPath();
  for (let i = 0; i <= 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    const radius = r * (1 + 0.045 * Math.sin(i * 1.7) + 0.03 * Math.cos(i * 2.9));
    c.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  c.closePath();
  const wax = c.createRadialGradient(-r / 3, -r / 3, r / 6, 0, 0, r * 1.1);
  wax.addColorStop(0, "#c4633a");
  wax.addColorStop(1, "#7c3014");
  c.fillStyle = wax;
  c.shadowColor = "rgba(60,30,10,0.35)";
  c.shadowBlur = r / 6;
  c.shadowOffsetY = r / 16;
  c.fill();
  c.shadowColor = "transparent";
  c.strokeStyle = "rgba(255,224,190,0.45)";
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(0, 0, r * 0.74, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = "#f6dcc0";
  c.textAlign = "center";
  c.textBaseline = "middle";
  setFont(c, { size: r * (text.length > 1 ? 0.72 : 0.92), family: SERIF, weight: 600 });
  c.fillText(text, 0, r * 0.04);
  c.resetTransform();
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
}

function statRow(c: Ctx, stats: CardData["stats"], x: number, y: number, width: number, columns: number) {
  const cell = width / columns;
  stats.forEach(([value, label], i) => {
    const left = x + (i % columns) * cell;
    const top = y + Math.floor(i / columns) * 128;
    if (i % columns) {
      c.fillStyle = "rgba(168,122,51,0.55)";
      c.fillRect(left - 20, top - 44, 1.5, 84);
    }
    c.fillStyle = INK;
    fitText(c, value, left, top, cell - 40, { size: 60, family: SERIF, weight: 600 });
    c.fillStyle = SOFT;
    fitText(c, label, left, top + 34, cell - 40, { size: 23 }, 15);
  });
}

function timeline(c: Ctx, d: CardData, x: number, y: number, width: number, height: number) {
  c.fillStyle = SOFT;
  fitText(c, d.barsTitle, x, y - height - 16, width, { size: 20 });
  const most = Math.max(1, ...d.bars.map((bar) => bar.value));
  const step = width / d.bars.length;
  const bar = Math.min(58, step * 0.62);
  c.strokeStyle = INK;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + width, y);
  c.stroke();
  c.textAlign = "center";
  d.bars.forEach(({ label, value }, i) => {
    const middle = x + step * (i + 0.5);
    const tall = (value / most) * (height - 26);
    if (value) {
      c.fillStyle = i === d.bars.length - 1 ? RUST : BRASS;
      c.fillRect(middle - bar / 2, y - tall, bar, tall);
      c.fillStyle = INK;
      setFont(c, { size: 18, weight: 600 });
      c.fillText(String(value), middle, y - tall - 6);
    }
    // Short careers name every bar; long ones every other, so the years stay legible.
    if (d.bars.length <= 8 || i % 2 === 0) {
      c.fillStyle = SOFT;
      setFont(c, { size: 18 });
      c.fillText(label, middle, y + 24);
    }
  });
  c.textAlign = "left";
}

function draw(c: Ctx, shape: Shape, d: CardData, address: string) {
  const [w, h] = SIZE[shape];
  const x = 76;
  const inner = w - 2 * x;
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  sheet(c, w, h);
  const seal = shape === "wide" ? 62 : 84;
  c.fillStyle = RUST;
  fitText(c, d.eyebrow, x, 98, inner - 170, { size: 25, weight: 600 }, 17);
  c.fillStyle = INK;
  const top = shape === "wide" ? 166 : 196;
  fitText(c, d.title, x, top, inner - 170, { size: shape === "wide" ? 62 : 70, family: SERIF, weight: 600 });
  c.fillStyle = SOFT;
  const under = top + (shape === "wide" ? 40 : 50);
  fitText(c, d.years + (d.field ? "  ·  " + d.field : ""), x, under, inner - 170, { size: 28 }, 20);
  waxSeal(c, w - x - seal + 6, shape === "wide" ? 128 : 160, seal, d.seal);
  if (shape === "wide") {
    statRow(c, d.stats, x, 296, inner, 4);
    c.fillStyle = INK;
    fitText(c, d.line, x, 384, inner, { size: 27, family: SERIF, weight: 600 }, 17);
    timeline(c, d, x, 528, inner, 84);
  } else {
    statRow(c, d.stats, x, 400, inner, 2);
    c.fillStyle = INK;
    fitText(c, d.line, x, 660, inner, { size: 33, family: SERIF, weight: 600 }, 18);
    timeline(c, d, x, 1180, inner, 400);
  }
  c.fillStyle = SOFT;
  const foot = h - 48;
  fitText(c, "Science Manager 1900", x, foot, inner / 2, { size: 20, weight: 600 });
  c.textAlign = "right";
  fitText(c, address, w - x, foot, inner / 2, { size: 20 });
  c.textAlign = "left";
}

/** Paints the card; resolves once the page fonts are ready, or right away without them. */
export async function paintCard(canvas: HTMLCanvasElement, shape: Shape, d: CardData, address: string) {
  try {
    await Promise.all([
      document.fonts.load(`600 40px "Source Serif 4"`, d.title),
      document.fonts.load(`400 20px "IBM Plex Sans"`, d.line),
      document.fonts.load(`600 20px "IBM Plex Sans"`, d.eyebrow),
    ]);
  } catch {
    /* the fallback fonts still give a readable card */
  }
  [canvas.width, canvas.height] = SIZE[shape];
  const c = canvas.getContext("2d");
  if (c) draw(c, shape, d, address);
}

export const cardBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(Error("Canvas"))), "image/png"),
  );
