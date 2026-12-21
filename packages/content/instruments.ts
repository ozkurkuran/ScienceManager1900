import { generations } from "./technology";
import { facilities, facilityFields } from "./routes";
import { specifications } from "./equipment";
import { catalog } from "./index";

// Stable model IDs shared with the expanded catalogue. Prices and scatter
// are game balance values. The original market and save digest stay intact.
export const instrument = {
  BIO: 8,
  CHE: 76,
  MAT: 77,
  MED: 78,
} as const;
/** Chemistry's electrical instrument: its topics need both kinds of measurement. */
export const conductivityBridge = 79;

export const mirrorGalvanometer = 80;
export const kymograph = 81;
export const stringGalvanometer = 82;

type Instrument = {
  since?: number;
  name: string;
  use: string;
  field: string;
  mode: number;
  cost: number;
  sigma: number;
};
export const instruments: Partial<Record<number, Instrument>> = {
  [instrument.BIO]: {
    field: "BIO", mode: 2, cost: catalog.cost[instrument.BIO], sigma: catalog.sigma[instrument.BIO],
    name: "Işık mikroskobu|Light microscope",
    use: "Biyoloji · Örnek incelemesi|Biology · Specimen examination",
  },
  [instrument.CHE]: {
    field: "CHE", mode: 0, cost: 28000, sigma: 0.68,
    name: "Abbe refraktometresi|Abbe refractometer",
    use: "Kimya · Kırılma indisi ölçümü|Chemistry · Refractive index measurement",
  },
  [instrument.MAT]: {
    field: "MAT", mode: 2, cost: 4000, sigma: 0.58,
    name: "Hesap cetveli|Slide rule",
    use: "Matematik · Logaritmik ölçeklerle hesaplama|Mathematics · Calculation with logarithmic scales",
  },
  [conductivityBridge]: {
    field: "CHE", mode: 1, cost: 26000, sigma: 0.68,
    name: "Kohlrausch iletkenlik köprüsü|Kohlrausch conductivity bridge",
    use: "Kimya · Çözeltilerin elektriksel iletkenliğinin ölçümü|Chemistry · Measuring the electrical conductivity of solutions",
  },
  [mirrorGalvanometer]: {
    field: "MED", mode: 1, cost: 19500, sigma: 0.79,
    name: "Aynalı galvanometre|Mirror galvanometer",
    use: "Tıp · Zayıf biyoelektrik akımların ölçümü|Medicine · Measuring weak bioelectric currents",
  },
  [kymograph]: {
    field: "MED", mode: 2, cost: 17500, sigma: 0.63,
    name: "Kimograf|Kymograph",
    use: "Tıp · Fizyolojik kayıtların incelenmesi|Medicine · Analysis of physiological traces",
  },
  [stringGalvanometer]: {
    field: "MED", mode: 1, cost: 42500, sigma: 0.46, since: 1903,
    name: "Telli galvanometre|String galvanometer",
    use: "Tıp · Kalp sinyallerinin hassas kaydı|Medicine · Precision recording of heart signals",
  },
  [instrument.MED]: {
    field: "MED", mode: 1, cost: 31000, sigma: 0.68,
    name: "Kapiler elektrometre|Capillary electrometer",
    use: "Tıp · Kalbin elektriksel etkinliğinin kaydı|Medicine · Recording the electrical activity of the heart",
  },
};

for(const f of facilities) {
  instruments[f.model] = {
    field:facilityFields(f.model)![0], mode:f.mode, cost:f.price, sigma:f.sigma, since:f.since,
    name:f.name, use:facilityFields(f.model)!.join(" · ")+" | "+facilityFields(f.model)!.join(" · ")
  };
}

for(const [id,g] of generations) {
 const base=instruments[g.base]!;
 instruments[id]={...base, name:g.name,cost:g.cost,sigma:g.sigma,since:g.since,use:base.name};
}

// Chemistry topics use optical and electrical measurements alike (21 topics:
// 11 optical, 9 electrical), so a chemistry lab starts with one of each.
// Saves started before the bridge keep the single refractometer.
export function foundingModels(field: string, standard: number[], bridge = true) {
  if (field === "CHE" && bridge) return [instrument.CHE, conductivityBridge];
  const model = instrument[field as keyof typeof instrument];
  return model === undefined ? standard : [model];
}

export const deviceName = (model: number) => specifications.get(model)?.name ?? instruments[model]?.name ?? catalog.names[model];
export const deviceSigma = (model: number) => specifications.get(model)?.sigma ?? instruments[model]?.sigma ?? catalog.sigma[model];
export const deviceCost = (model: number) => specifications.get(model)?.cost ?? instruments[model]?.cost ?? catalog.cost[model];
