import { random } from "../math";

/**
 * Names of the invented people who write letters. They are deliberately not in
 * the scientist catalogue: `tests/bonds.test.ts` checks that no combination
 * equals the name of a real person the game knows.
 */
const GIVEN = [
  "Nazmiye", "Tomas", "Behice", "Anselm", "Vesile", "Ivo", "Lorin", "Şadan",
  "Odile", "Rasim", "Katya", "Fikri", "Aino", "Nedim", "Pilar", "Zübeyde",
  "Matteo", "Refika", "Joren", "Suzan", "Emin", "Greta", "Yakup", "Ilse",
  "Muzaffer", "Clara", "Rüstem", "Hanne", "Cavit", "Marisol", "Bedri", "Livia",
  "Nihal", "Oskar", "Perihan", "Teodor", "Sabiha", "Milan", "Handan", "Aurel",
  "Seher", "Bram", "Türkan", "Renzo", "Macide", "Elio", "Feyza",
];
const FAMILY = [
  "Karabey", "Lindqvar", "Tepeli", "Marovic", "Yalçınkaya", "Dorval", "Akarsu", "Brenner",
  "Sarıgül", "Ottavi", "Demirhan", "Vesterby", "Çınarlı", "Holub", "Taşpınar", "Ferrante",
  "Günaltay", "Roosen", "Bozdağ", "Almirante", "Kocaoğlu", "Weidling", "Işıklar", "Navarre",
  "Tuzcu", "Halloran", "Erbaş", "Zelinka", "Pekcan", "Moravetz", "Ustaoğlu",
];
/** Every pair appears once before the sequence repeats (both lengths are prime). */
export const BOND_NAME_COUNT = GIVEN.length * FAMILY.length;
export const bondName = (n: number) =>
  GIVEN[(n * 5) % GIVEN.length] + " " + FAMILY[(n * 7) % FAMILY.length];

/** Some languages need the grammatical gender of the writer; the second list holds the game's own invented staff. */
const WOMEN = new Set(
  ("Nazmiye Behice Vesile Şadan Odile Katya Aino Pilar Zübeyde Refika Suzan Greta Ilse Clara Hanne Marisol " +
    "Livia Nihal Perihan Sabiha Handan Seher Türkan Macide Feyza " +
    "Mina Ada Rosa Nora Işıl Ayla Meri Emma Lina Elif Eda Mira Ela Narin Sena Mila Duru İpek").split(" "),
);
export const isWomanName = (name: string) => WOMEN.has(name.split(" ")[0]);

/** The name of the k-th invented person of a career. */
export const bondNameIndex = (seed: string, k: number) =>
  (Math.floor(random(seed, "bond/names") * BOND_NAME_COUNT) + k) % BOND_NAME_COUNT;

/** Two letter writers speak of themselves as women; their names come from an unused stretch. */
export function bondWomanIndex(seed: string, k: number, stretch: number) {
  let n = (bondNameIndex(seed, k) + stretch) % BOND_NAME_COUNT;
  while (!isWomanName(bondName(n))) n = (n + 1) % BOND_NAME_COUNT;
  return n;
}
