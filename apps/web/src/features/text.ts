import { rescueLabels, rescuePhrases } from "./rescue/text";
import { paceLabels, pacePhrases } from "./pace/text";
import { storiesLabels, storiesPhrases } from "./stories/text";
import { chaptersLabels, chaptersPhrases } from "./chapters/text";
import { bondsLabels, bondsPhrases } from "./bonds/text";
import { returningLabels, returningPhrases } from "./returning/text";
import { realPapersPhrases } from "./realpapers/phrases";
import type { ExtraLang, PhraseTable } from "./types";

export const featureLabels: Record<string, string> = {
  ...rescueLabels,
  ...paceLabels,
  ...storiesLabels,
  ...chaptersLabels,
  ...bondsLabels,
  ...returningLabels,
};

const TABLES: PhraseTable[] = [
  rescuePhrases,
  pacePhrases,
  storiesPhrases,
  chaptersPhrases,
  bondsPhrases,
  returningPhrases,
  realPapersPhrases,
];
export const featurePhrases = (lang: ExtraLang): Record<string, string> =>
  Object.assign({}, ...TABLES.map((table) => table[lang]));
