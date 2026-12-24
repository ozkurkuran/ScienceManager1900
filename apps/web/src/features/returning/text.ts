import type { PhraseTable } from "../types";
import { de } from "./text/de";
import { es } from "./text/es";
import { fr } from "./text/fr";
import { it } from "./text/it";
import { nl } from "./text/nl";

/** Names of this feature's news and ledger kinds, as "Türkçe|English". */
export const returningLabels: Record<string, string> = {};

/** German, French, Spanish, Dutch and Italian texts, keyed by the English half. */
export const returningPhrases: PhraseTable = { de, fr, es, nl, it };
