import type { Lang } from "../../../i18n";
import { parseStories, type StoryText } from "./parse";
import tr1 from "./tr1";
import tr2 from "./tr2";
import tr3 from "./tr3";
import tr4 from "./tr4";
import en1 from "./en1";
import en2 from "./en2";
import en3 from "./en3";
import en4 from "./en4";
import de1 from "./de1";
import de2 from "./de2";
import de3 from "./de3";
import de4 from "./de4";
import fr1 from "./fr1";
import fr2 from "./fr2";
import fr3 from "./fr3";
import fr4 from "./fr4";
import es1 from "./es1";
import es2 from "./es2";
import es3 from "./es3";
import es4 from "./es4";
import nl1 from "./nl1";
import nl2 from "./nl2";
import nl3 from "./nl3";
import nl4 from "./nl4";
import it1 from "./it1";
import it2 from "./it2";
import it3 from "./it3";
import it4 from "./it4";

export type { StoryText } from "./parse";

const SOURCES: Record<Lang, string[]> = {
  tr: [tr1, tr2, tr3, tr4],
  en: [en1, en2, en3, en4],
  de: [de1, de2, de3, de4],
  fr: [fr1, fr2, fr3, fr4],
  es: [es1, es2, es3, es4],
  nl: [nl1, nl2, nl3, nl4],
  it: [it1, it2, it3, it4],
};
const parsed: Partial<Record<Lang, Record<string, StoryText>>> = {};

/** Every scene in one language; parsed on first use. */
export const storyTexts = (lang: Lang): Record<string, StoryText> => (parsed[lang] ??= parseStories(...SOURCES[lang]));
