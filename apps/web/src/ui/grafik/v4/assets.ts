// ScienceManager1900 · Grafik v4 "Diorama 3D" asset helpers
// Maps game state (era, section, device model, fictional staff, growth level)
// to the pre-rendered 3D diorama assets in /assets/v4/.
// Real historical scientists must NEVER use a 3D bust portrait (PROMPT-v4 section 2.5).

export type V4Era = 1900 | 1955 | 2020 | 2041;

/** Building style of a career; the dark 2041 set belongs to the separate Future lab. */
export function v4EraForYear(year: number): V4Era {
  if (year >= 1990) return 2020;
  if (year >= 1940) return 1955;
  return 1900;
}

const BASE = import.meta.env.BASE_URL + "assets/v4/";

export type BackdropKey =
  | "desk"
  | "lab55"
  | "show"
  | "show55"
  | "office"
  | "office55"
  | "lib"
  | "lib55"
  | "mail"
  | "fin";

/** Backdrop image URL for a given section board and era (desktop or mobile). */
export function v4BackdropForBoard(
  board: string,
  year: number,
  mobile = false,
): string | null {
  const modern = year >= 1940;
  let key: BackdropKey | null = null;
  switch (board) {
    case "Arastirma":
    case "Proje":
      key = modern ? "lab55" : "desk";
      break;
    case "CihazPazari":
    case "Atolye":
      key = modern ? "show55" : "show";
      break;
    case "Personel":
    case "Kariyer":
      key = modern ? "office55" : "office";
      break;
    case "Yayinlar":
    case "Dunya":
    case "Ayarlar":
      key = modern ? "lib55" : "lib";
      break;
    case "GelenKutusu":
      key = "mail";
      break;
    case "Finans":
      key = "fin";
      break;
    default:
      return null;
  }
  return `${BASE}bd_${key}${mobile ? "_m" : ""}.jpg`;
}

/** True for boards whose main panels are mostly light cards (use washed-out glass overlay). */
export function v4IsLightBackdrop(board: string): boolean {
  return ["Arastirma", "CihazPazari", "Atolye", "Personel", "Kariyer", "Yayinlar", "Dunya", "Ayarlar", "Finans"].includes(
    board,
  );
}

/** Pre-rendered lab scene image for the home Laboratuvar view. */
export function v4LabScene(year: number, mobile = false): string {
  const m = mobile ? "_m" : "";
  if (year >= 2030) return `${BASE}sc_future${m}.jpg`;
  if (year >= 1990) return `${BASE}sc_lab2020${m}.jpg`;
  if (year >= 1940) return `${BASE}sc_lab1955${m}.jpg`;
  return mobile ? `${BASE}sc_lab_m.jpg` : `${BASE}sc_lab1900.jpg`;
}

export function v4FacadeScene(newCareer = false): string {
  return newCareer ? `${BASE}sc_facade_nk.jpg` : `${BASE}sc_facade.jpg`;
}

export function v4EmptyLabScene(): string {
  return `${BASE}sc_empty.jpg`;
}

export function v4WorldMapScene(): string {
  return `${BASE}sc_map.jpg`;
}

/** Growth level clamped to 1..4 for facade and cutaway renders. */
export function clampGrowthLevel(level: number): 1 | 2 | 3 | 4 {
  if (level <= 1) return 1;
  if (level === 2) return 2;
  if (level === 3) return 3;
  return 4;
}

export function v4GrowthFacade(level: number): string {
  return `${BASE}gr_fac${clampGrowthLevel(level)}.png`;
}

export function v4GrowthCutaway(level: number, big = false): string {
  const lvl = clampGrowthLevel(level);
  if (lvl === 3 && big) return `${BASE}gr_cut3_big.png`;
  return `${BASE}gr_cut${lvl}.png`;
}

/** 11 pre-rendered 3D device thumbnails matching world.js DEVICES. */
export const V4_DEVICES = [
  "prizma",
  "bobin",
  "pompa",
  "mikroskop",
  "elektrometre",
  "volta",
  "wheatstone",
  "galvanometre",
  "terazi",
  "kalorimetre",
  "osiloskop",
] as const;

export type V4DeviceId = (typeof V4_DEVICES)[number];

/** Deterministic mapping from engine device model index to a 3D device thumbnail. */
export function v4DeviceThumb(model: number | V4DeviceId): string {
  if (typeof model === "string") {
    return `${BASE}dev_${model}.png`;
  }
  const idx = Math.abs(Math.floor(model)) % V4_DEVICES.length;
  return `${BASE}dev_${V4_DEVICES[idx]}.png`;
}

/** 11 fictional character busts matching world.js LOOKS. Real historical people NEVER use these. */
export const V4_BUSTS = [
  "halil",
  "leyla",
  "ece",
  "deniz",
  "leo",
  "ada",
  "rosa",
  "sarp",
  "halit",
  "ali",
  "nora",
] as const;

export type V4BustId = (typeof V4_BUSTS)[number];

export function v4Bust(id: V4BustId): string {
  return `${BASE}pt_${id}.png`;
}

/** Pick a deterministic fictional bust for a staff member index or name (never for historical profiles). */
export function v4StaffBust(seed: number | string): string {
  if (typeof seed === "number") {
    const idx = Math.abs(Math.floor(seed)) % V4_BUSTS.length;
    return v4Bust(V4_BUSTS[idx]);
  }
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return v4Bust(V4_BUSTS[h % V4_BUSTS.length]);
}
