import type { PhraseTable } from "../types";
import { bondsDe } from "./phrases/de";
import { bondsEs } from "./phrases/es";
import { bondsFr } from "./phrases/fr";
import { bondsIt } from "./phrases/it";
import { bondsNl } from "./phrases/nl";

/** Names of this feature's news and ledger kinds, as "Türkçe|English". */
export const bondsLabels: Record<string, string> = {
  bondLetter: "Sana bir mektup geldi|A letter has arrived for you",
  bondWire: "Sana bir telgraf geldi|A telegram has arrived for you",
  bondPhone: "Telefon notun var|You have a telephone message",
  bondMail: "Sana bir e-posta geldi|An e-mail has arrived for you",
  bondNote: "Masana bir not bırakıldı|A note was left on your desk",
  bondReply: "Biri senden yanıt bekliyor|Someone is waiting for your reply",
  bondCost: "Mektuplara verilen söz|Promises made by letter",
};

/** German, French, Spanish, Dutch and Italian texts, keyed by the English half. */
export const bondsPhrases: PhraseTable = { de: bondsDe, fr: bondsFr, es: bondsEs, nl: bondsNl, it: bondsIt };
