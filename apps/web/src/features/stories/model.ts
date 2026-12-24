import {
  storyScene,
  storyStakes,
  type StoriesState,
  type StoryChoice,
  type StoryEntry,
  type StoryMedium,
  type StoryStakes,
} from "../../../../../packages/engine";
import type { I18n } from "../../i18n";
import { storyTexts } from "./text/all";

/** Opens the dialog of the waiting story. */
export const openStory = () => window.dispatchEvent(new Event("sm1900:story"));

export const mediumNames: Record<StoryMedium, string> = {
  letter: "Mektup|Letter",
  telegram: "Telgraf|Telegram",
  clipping: "Gazeteden|From the newspaper",
  memo: "Kurum içi not|Internal note",
  email: "E-posta|E-mail",
};

type Teller = Pick<I18n, "lang" | "year">;
type NameOf = (id: number) => string;

const fill = (text: string, values: { who?: string; year?: number }) =>
  text.replaceAll("{who}", values.who ?? "").replaceAll("{year}", String(values.year ?? ""));

/** The words of one scene, with the person and the year of the earlier decision filled in. */
export function tell(
  i: Teller,
  name: NameOf,
  log: StoryEntry[],
  scene: { id: string; person?: number; up?: number },
) {
  const text = storyTexts(i.lang)[scene.id];
  const values = {
    who: scene.person === undefined ? undefined : name(scene.person),
    year: scene.up === undefined ? undefined : i.year(log[scene.up].at),
  };
  return {
    title: text.title,
    body: fill(text.body, values),
    choices: text.choices.map((c) => ({ label: fill(c.label, values), done: fill(c.done, values) })),
  };
}

/** What came of a decision years later; undefined until the story ends. */
export function consequence(i: Teller, name: NameOf, entry: StoryEntry): string | undefined {
  if (!entry.back) return undefined;
  // Branches that lead to a new scene have no text of their own.
  const branches = storyScene(entry.id).choices[entry.i].then!;
  const n = branches.slice(0, entry.back.branch).filter((b) => !b.to).length;
  return fill(storyTexts(i.lang)[entry.id].choices[entry.i].later[n], {
    who: entry.person === undefined ? undefined : name(entry.person),
    year: i.year(entry.at),
  });
}

/** Each story with its follow-ups, newest story first. */
export function chronicle(state: StoriesState): number[][] {
  const chains: number[][] = [];
  state.log.forEach((entry, index) => {
    const parent = entry.up === undefined ? undefined : chains.find((c) => c.includes(entry.up!));
    if (parent) parent.push(index);
    else chains.push([index]);
  });
  return chains.reverse();
}

/** Last week in which something new could be read in this chain. */
export const lastNews = (entry: StoryEntry) => entry.back?.at ?? (entry.lapsed ? entry.at : -1);

export type Effect = { text: string; tone: "up" | "down" };
const LABELS: [Exclude<keyof StoryStakes, "cash">, string, boolean][] = [
  ["rep", "İtibar|Reputation", false],
  ["team", "Ekip motivasyonu|Team motivation", false],
  ["toil", "Ekip yorgunluğu|Team fatigue", false],
  ["mood", "Motivasyon|Motivation", true],
  ["tired", "Yorgunluk|Fatigue", true],
  ["loyal", "Sadakat|Loyalty", true],
  ["fame", "Ün|Fame", true],
  ["skill", "Beceri|Skill", true],
];

/** The immediate price and gain of a choice. */
export function effects(
  { pick, money }: Pick<I18n, "pick" | "money">,
  stakes: StoryStakes,
  cash: number,
  who?: string,
): Effect[] {
  const signed = (n: number, text: string) => (n > 0 ? "+" : "−") + text;
  const list: Effect[] = [];
  if (cash) list.push({ text: signed(cash, money(Math.abs(cash))), tone: cash > 0 ? "up" : "down" });
  for (const [key, label, personal] of LABELS) {
    const n = stakes[key];
    if (!n) continue;
    const worse = key === "toil" || key === "tired" ? n > 0 : n < 0;
    list.push({
      text: `${personal && who ? who + " · " : ""}${pick(label)} ${signed(n, String(Math.abs(n)))}`,
      tone: worse ? "down" : "up",
    });
  }
  return list;
}

/** What a consequence changed. */
export function echoEffects(i: Pick<I18n, "pick" | "money">, entry: StoryEntry, who?: string): Effect[] {
  if (!entry.back) return [];
  const branch = storyScene(entry.id).choices[entry.i].then![entry.back.branch];
  return effects(i, storyStakes(branch.now ?? {}, entry.person), entry.back.cash, who);
}

/** Which things may still change years later, without saying how. */
export function atStake({ pick }: Pick<I18n, "pick">, choice: StoryChoice, person?: number): string[] {
  const then = choice.then ?? [];
  const stakes = then.map((b) => storyStakes(b.now ?? {}, person));
  const touches = (...keys: (keyof StoryStakes)[]) => stakes.some((s) => keys.some((k) => s[k]));
  return [
    then.some((b) => b.to) && pick("yeni bir karar|a new decision"),
    touches("cash") && pick("para|money"),
    touches("rep") && pick("itibar|reputation"),
    touches("team", "toil") && pick("ekip|the team"),
    touches("mood", "tired", "loyal", "fame", "skill") && pick("bu kişi|this person"),
  ].filter((x): x is string => !!x);
}
