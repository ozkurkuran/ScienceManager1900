import { generations } from "../../../../packages/content/technology";
import { PALETTE, type Paint } from "./pixel";
import * as A from "./deviceArtA";
import * as B from "./deviceArtB";

/**
 * Silhouette family of each instrument that has no hand-placed sprite. Models in
 * one family share a shape; colours, lamp patterns and counts come from the model
 * id, so no two models draw the same pixels.
 */
const shapes = { ...A, ...B } as Record<string, A.Shape | unknown>;
const FAMILIES: Record<string, number[]> = {
  meter: [856, 5, 7, 191510, 193008],
  tube: [12, 46, 180006, 180011, 190006, 190007, 193010],
  scope: [852, 180012, 190012, 193007, 194601],
  telescope: [854, 193003],
  dome: [194606, 199107, 199108, 202111],
  craft: [197612, 200108, 199111, 201110, 202110],
  mirror: [202101],
  dish: [855, 201105],
  ring: [193001, 194609, 200101],
  torus: [202112],
  lshape: [6, 69, 180009, 201104],
  rack: [853, 17, 18, 19, 48, 53, 54, 56, 58, 59, 202103, 201107],
  calc: [55, 196112],
  mechCalc: [850, 16],
  pc: [75],
  card: [57, 200107],
  quantum: [33, 34, 73, 200110, 202108],
  cryo: [201112],
  seq: [11, 38, 41, 42, 44, 45, 51, 52, 196107, 197607, 199101, 199102, 200102, 200103, 201102, 201103, 201109, 202104, 202105],
  cycler: [40, 50, 197606, 199103],
  centrifuge: [9, 37, 191502, 194602],
  gel: [36, 193006],
  column: [10, 35, 43, 68, 74, 201108],
  probe: [27],
  magnet: [22, 64, 194603, 196101, 197608],
  mspec: [858, 31, 60, 65, 66, 191501, 193009, 199110, 200104, 202106],
  chrom: [23, 62, 194605, 196108],
  spectro: [21, 24, 25, 61, 63, 180007, 194610],
  phmeter: [20, 193005],
  counter: [29, 30, 47, 190002, 191503, 194611],
  chamber: [861, 190001, 194608],
  gantry: [14, 15, 49, 196111, 197603, 199104],
  eeg: [13, 191504],
  clamp: [39, 197602],
  ccd: [26, 196110],
  laser: [28, 196102, 199105],
  clock: [32, 191511, 194612],
  robot: [70, 196103],
  litho: [857, 71, 72, 197611, 199106, 200106, 201101, 202102],
  printer: [863, 197609, 199109, 200109],
  autolab: [851, 67, 202109],
  seismo: [859, 180010, 190010],
  sphere: [193002],
  wires: [201111],
  buoy: [200111],
  blocks: [860, 190011],
  pile: [180001],
  gravimeter: [191512],
  tunnel: [862, 190009],
  diffraction: [864, 191507, 191508],
  droplet: [190004],
  eyeCam: [200112],
};
const FAMILY_OF = new Map<number, string>();
for (const [name, ids] of Object.entries(FAMILIES)) for (const id of ids) FAMILY_OF.set(id, name);

export const deviceFamily = (model: number): string | undefined => FAMILY_OF.get(model);

for(const [id,g] of generations) FAMILY_OF.set(id,g.shape);

/** Twelve-bit serial plate on the table's front corner; the id keeps every model distinct. */
function serialPlate(px: Paint, cx: number, top: number, model: number) {
  const bits = (Math.imul(model, 2246822519) >>> 11) & 0xfff;
  for (let i = 0; i < 12; i++)
    px(cx - 3 + (i % 6), top + 2 + Math.floor(i / 6), 1, 1, (bits >> i) & 1 ? PALETTE.brassDark : PALETTE.woodDark);
}

/** Draws the model's family silhouette; false when the model has none. */
export function drawArt(px: Paint, model: number, cx: number, top: number, broken: boolean): boolean {
  const name = FAMILY_OF.get(model);
  const shape = name && (shapes[name] as A.Shape | undefined);
  if (!shape) return false;
  shape(px, cx, top, Math.imul(model ^ 0x9e37, 2654435761) >>> 20, broken);
  serialPlate(px, cx, top, model);
  return true;
}
