import {
  keepsakes,
  LEGACY,
  legacyFund,
  studentFee,
  type Keepsake,
} from "../../../../../packages/engine";
import { format, type I18n } from "../../i18n";

export const KEEPSAKES = keepsakes;
export const KEEPSAKE_NAME: Record<Keepsake, string> = {
  notebook: "Eski defter|Old notebook",
  letter: "Tavsiye mektubu|Letter of recommendation",
  fund: "Emanet kasa|Money put by",
  student: "Yetişmiş öğrenci|Trained student",
};
const EFFECT: Record<Keepsake, string> = {
  notebook: "Yeni kurucu {n} beceri puanı önde başlar.|The new founder starts {n} skill points ahead.",
  letter: "Kurum {n} itibarla açılır.|The institute opens with {n} reputation.",
  fund: "Açılış kasasına {money} eklenir.|{money} is added to the opening funds.",
  student:
    "Kadrondaki ilk boş yerin adayı {n} beceri puanı önde başlar. Onu işe alman için kasana {money} eklenir.|The candidate for your first open post starts {n} skill points ahead. {money} is added to your funds to help hire them.",
};

export const keepsakeEffect = (kind: Keepsake, { pick, money }: I18n) =>
  format(pick(EFFECT[kind]), {
    n: kind === "fund" ? 0 : LEGACY[kind],
    money: money(kind === "fund" ? legacyFund : studentFee),
  });
