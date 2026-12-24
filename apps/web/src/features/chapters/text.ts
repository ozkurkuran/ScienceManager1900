import type { PhraseTable } from "../types";
import { de } from "./textDe";
import { es } from "./textEs";
import { fr } from "./textFr";
import { it } from "./textIt";
import { nl } from "./textNl";

/** Names of this feature's news and ledger kinds, as "Türkçe|English". */
export const chaptersLabels: Record<string, string> = {
  chapterOpen: "Yeni bölüm başladı|A new chapter begins",
  chapterDefault: "Bölüm hedefi belirlendi|Chapter goal set",
  chapterStage: "Bölüm hedefine bir adım daha|A step closer to the chapter goal",
  chapterMet: "Bölüm hedefi tamamlandı|Chapter goal reached",
  chapterBest: "Hedefin çok ötesine geçildi|Far beyond the chapter goal",
  chapterLetter: "Rakipten mektup|Letter from your rival",
  chapterEnd: "Bölüm kapandı|Chapter closed",
  chapterGrant: "Bölüm ödeneği|Chapter grant",
};

/** German, French, Spanish, Dutch and Italian texts, keyed by the English half. */
export const chaptersPhrases: PhraseTable = { de, fr, es, nl, it };
