import type { Lang } from "../../i18n";
import type { ManualContent } from "./types";
import { trManual } from "./tr";
import { enManual } from "./en";
import { deManual } from "./de";
import { frManual } from "./fr";
import { esManual } from "./es";
import { nlManual } from "./nl";
import { itManual } from "./it";

export const MANUALS: Record<Lang, ManualContent> = {
  tr: trManual,
  en: enManual,
  de: deManual,
  fr: frManual,
  es: esManual,
  nl: nlManual,
  it: itManual,
};
