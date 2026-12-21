import data from "./equipment-data.json";

type Row<T> = T[keyof T];
type Equipment = Row<typeof data.devices>;
export type Company = Row<typeof data.companies>;
export const companies: Record<number, Company> = data.companies;
export const profiles: Partial<Record<number, Row<typeof data.profiles>>> =
  data.profiles;
export const equipment: Partial<Record<number, Equipment>> = data.devices;
export const equipmentIds = Object.keys(equipment).map(Number);

// These are gameplay parameters, not conversions of historic nominal prices.
// Apply the first documented partner's period scores at introduction. A device
// with no COM match has neutral modifiers. Keep the result stable on replay.
// Single purchase / list amounts only. Exclude construction budgets, grants,
// subscriptions, price ranges, consumables and unverified estimates.
// Values are nominal USD. Dates and qualifications stay in the source text.
export const nominal: Partial<Record<number, number>> = {
  191510: 160,
  193005: 195,
  193007: 64.95,
  193008: 54.4,
  193011: 723,
  194601: 795,
  194602: 13200,
  194605: 1375,
  196101: 23750,
  196106: 18500,
  196112: 395,
  197607: 92500,
  200112: 149.99,
  201103: 985000,
  202104: 1250000,
  202105: 779000,
};
export const specifications = new Map(
  equipmentIds.map((i) => {
    const e = equipment[i]!;
    const supplier = e.offer;
    const tier = (e.cost + (profiles[i]?.cost ?? e.cost)) / 200;
    const era = Math.max(0, e.year - 1900) / 126;
    const premium = ((supplier?.price ?? 60) - 60) / 200;
    // A bounded adjustment keeps different eras affordable in game currency.
    const usd = nominal[i];
    const priceSignal = usd
      ? Math.max(-0.1, Math.min(0.1, Math.log10(usd / 10000) * 0.05))
      : 0;
    const innovation = ((supplier?.precision ?? 75) - 75) / 1000;
    return [
      i,
      {
        name: e.display ||
          (i === 180004 ? "Thomson aynalı galvanometresi" : e.label) +
          "|" +
          e.en,
        cost:
          Math.round(
            (95 + 390 * tier + 850 * tier ** 3) * (1 + premium + priceSignal),
          ) * 100,
        sigma:
          Math.round(
            Math.max(0.11, 0.61 - 0.3 * era - 0.16 * tier - innovation) * 100,
          ) / 100,
        upkeep: e.upkeep * (1 + (85 - (supplier?.service ?? 85)) / 100),
        kind: Number(e.modes[0]),
      },
    ];
  }),
);

// Focused instruments have narrower applications than the whole discipline.
// Topic keys stay stable when new research is added to a period.
const focus: Record<string, Record<number, string[]>> = {};
function link(field: string, models: number[], keys: string) {
  const group = (focus[field] ??= {});
  for (const model of models)
    group[model] = keys.split(" ").map((k) => field + k);
}
link("MED", [180004, 190003], "05 1946_0 2011_1");
link(
  "MED",
  [180008, 190005, 193004, 194602, 200105, 201108],
  "11 12 1915_1 2011_0 2021_1",
);
link("MED", [180011, 190007, 196111], "11 12 1961_0 2011_0 2021_0 2021_1");
link("MED", [197603, 199104], "1976_0 2011_0 2021_0 2021_1");
link("MED", [191504, 197602], "12 1915_0 2001_0 2011_1");
link(
  "MED",
  [
    197606, 197607, 199101, 199102, 199103, 200102, 200103, 201102, 201103,
    201109, 202104, 202105,
  ],
  "1915_0 1946_0 1991_1 2001_0 2001_1 2021_0",
);
link(
  "GEO",
  [180010, 190010, 191512],
  "1900_07 1915_12 1930_03 1930_05 2011_01 2011_02",
);
link("BME", [180004, 190003], "1900_01 1900_06 1900_11 1900_13 1900_18");
link("BME", [180011, 190007, 196111], "1900_09");
link("BME", [197603, 199104], "1900_10 1900_17");
link("NEU", [191504, 194601], "1900_05 1900_07 1900_08 1900_17");
link("NEU", [197602], "1900_04 1900_08 1900_12 1900_13 1900_17");
link(
  "NEU",
  [197603, 199104],
  "1900_06 1900_09 1900_13 1900_14 1900_16 1900_18",
);
link("INS", [180004, 190003], "1900_01");
link("INS", [190001, 194608], "1900_02");
link("INS", [191501], "1900_03 1900_15");
link("INS", [190002, 191503, 201111], "1900_04");
link("INS", [193004, 196105, 201108], "1900_05 1900_16");
link("INS", [191511, 194612], "1900_09 1900_18");
link("INS", [196110], "1900_11");
link("INS", [197604, 197605], "1900_12");
link("INS", [180009, 201104], "1900_17");
link("AST", [180005, 180007], "1900_02 1900_04 1930_04 1946_06");
link("AST", [200108], "1900_04 2001_05");
link("AST", [201104], "2011_01 2011_04");
link("AST", [201105], "2011_04 2021_05");
link("ENE", [193001, 194609, 200101, 202112], "1900_03 1900_15");
link("CSE", [200110, 201107, 202108], "1991_11 2011_11 2021_07 2021_08");

link(
  "MEC",
  [190009],
  "1900_07 1915_05 1915_06 1930_08 1991_06 2001_07 2011_07",
);
link(
  "AER",
  [190009],
  "1900_01 1900_03 1900_05 1900_06 1900_11 1900_15 1900_18",
);
link(
  "AER",
  [197612, 199111, 200108, 201110, 202101, 202110],
  "1900_07 1900_10 1900_12 1900_14 1900_16 1900_17",
);
link("NAN", [190005, 180008], "1900_01 1900_03 1900_10 1900_16");
link(
  "NAN",
  [197604, 197605],
  "1900_03 1900_05 1900_07 1900_08 1900_09 1900_12 1900_14 1900_17",
);
link(
  "MSE",
  [180011, 190007, 190008],
  "1900_07 1900_08 1930_03 1946_07 1946_08 1976_03 1976_04 2001_01 2011_02 2011_03",
);
link("EEE", [190006], "1900_01 1900_06 1915_11 1930_12 1946_01");
link(
  "EEE",
  [197611, 199106, 200106, 201101, 202102],
  "1930_11 1976_01 2001_03 2001_04 2011_02 2011_12",
);
link(
  "ENV",
  [200111],
  "1900_01 1900_02 1900_11 1900_13 1900_14 1900_15 1900_16",
);
link(
  "PSY",
  [191504, 197603, 199104],
  "1900_01 1900_03 1900_07 1900_09 1900_13 1900_15 1900_16",
);
link(
  "AIM",
  [200107, 201106, 202103],
  "1976_02 1991_05 1991_06 2001_01 2001_07 2011_04 2011_10 2021_05 2021_06",
);
link(
  "PHY",
  [
    180005, 180007, 193003, 194606, 197612, 199107, 199108, 200108, 202101,
    202110, 202111,
  ],
  "01 1915_0 1915_1 1961_0 1976_1 1991_0 2011_1 2021_0",
);
link("PHY", [180009, 201104], "01 1946_1 2001_1 2011_0 2021_1");
link(
  "CHE",
  [190008, 191509, 194603, 194604, 196101, 196109, 197608],
  "05 06 1915_0 1915_1 1930_0 1946_0 1961_1 1976_0 1976_1 1991_1 2001_0 2001_1",
);
const sequencing = [
  197606, 197607, 199101, 199102, 199103, 200102, 200103, 201102, 201103,
  201109, 202104, 202105,
];
link(
  "BIO",
  sequencing,
  "11 12 10 1915_1 1930_0 1946_0 1946_1 1976_1 1991_0 1991_1 2001_1 2011_1 2021_0",
);
link(
  "AGR",
  sequencing,
  "1900_01 1900_06 1900_07 1900_09 1900_10 1900_11 1900_12 1900_16 1900_17",
);
link(
  "PHA",
  sequencing,
  "1900_01 1900_03 1900_10 1900_12 1900_13 1900_14 1900_15 1900_16 1900_18",
);
link("MAT", [191505], "01 1915_1 1946_0 1946_1 1961_0 1961_1 1976_0 1976_1");

// Error analysis, process modelling, photonics and material characterisation
// also give the engineering tools a use in the founding departments.
link("MAT", [180010, 190010, 191512], "02 1915_0 1946_1 1961_1 1991_0 1991_1");
link("MAT", [190009], "02 1946_0 1961_0 1976_0");
link("MAT", [190011], "02 1915_0 1961_1 2001_1");
link("PHY", [199106, 200106, 201101, 202102], "1930_0 1946_0 1991_1 2001_0");
link("CHE", [196103], "1961_0 1991_0 2021_0");
link("CHE", [197609, 199109, 200109], "1915_1 1930_1 1991_0 2001_0");

export function supports(i: number, mode: number, field: string, key?: string) {
  const e = equipment[i]!;
  if (!field) return mode !== 2 && e.modes.includes(String(mode));
  if (!e.areas.includes(field)) return false;
  const keys = focus[field]?.[i];
  if (keys && key) return keys.includes(key);
  return mode === 2 || e.modes.includes(String(mode));
}
