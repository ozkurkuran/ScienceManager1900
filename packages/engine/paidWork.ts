import { b, disciplines } from "../content";
import type { Lab } from "../contracts";
import { member } from "./academy";

const offerInterval = 4;
const jobs: Record<string, readonly [string, string]> = {
  PHY: [
    "Fabrika cihazı kalibrasyonu|Factory instrument calibration",
    "Optik alet ayarı|Optical instrument adjustment",
  ],
  BIO: [
    "Tohum kalitesi incelemesi|Seed quality inspection",
    "Tarım kooperatifine danışmanlık|Farm cooperative consulting",
  ],
  CHE: [
    "Sabun numunesi analizi|Soap sample analysis",
    "Su kalitesi testi|Water quality testing",
  ],
  MED: [
    "Poliklinik nöbeti|Clinic shift",
    "Hasta muayenesi|Patient consultations",
  ],
  MAT: [
    "Tüccar hesaplarının denetimi|Merchant bookkeeping review",
    "Sigorta prim tablosu|Insurance premium table",
  ],
};

export function paidWorkOffer(lab: Lab, week: number, slot: number) {
  if (lab.paidWork || week % offerInterval !== 0) return;
  const specialty = disciplines[member(lab.institute, slot).specialty];
  const offers = jobs[specialty] ?? [
    "Özel ders|Private tutoring",
    "Teknik rapor incelemesi|Technical report review",
  ];
  return {
    slot,
    title: offers[(week / offerInterval) % offers.length],
    payment: Math.round((b.salary[slot - 1] ?? b.salary[0]) / 2),
  };
}
