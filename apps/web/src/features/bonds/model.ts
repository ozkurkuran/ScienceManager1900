import {
  bondLetter, bondName, bondState, isInvented, isWomanName, member, scientistName,
  type BondContact, type BondLetter, type BondMedium, type BondOption, type BondRecord, type View,
} from "../../../../../packages/engine";
import { labName } from "../../game/identity";
import { format, type I18n } from "../../i18n";
import { ACTS, MARKS, MOMENTS, ROLES, UI, UNSIGNED, WARMTH, WHERE } from "./strings";

const OPEN_LETTER = "sm1900:letter";
/** Any screen can open a letter; the overlay listens. */
export const openLetter = (i: number) => window.dispatchEvent(new CustomEvent(OPEN_LETTER, { detail: i }));
export function onOpenLetter(open: (i: number) => void) {
  const listen = (e: Event) => open(Number((e as CustomEvent<number>).detail));
  window.addEventListener(OPEN_LETTER, listen);
  return () => window.removeEventListener(OPEN_LETTER, listen);
}

export const lettersOf = (v: View): BondLetter[] => bondState(v.lab)?.letters ?? [];
export const contactOf = (v: View, k: number): BondContact => bondState(v.lab)!.contacts[k];
/** Staff keep the invented name they work under; everybody else has a name of their own. */
export const contactName = (c: BondContact) => (c.id === undefined ? bondName(c.name) : scientistName(c.id));
export const isWoman = (c: BondContact) => isWomanName(contactName(c));
export const awaitsReply = (r: BondLetter) => r.due !== undefined && r.x === undefined;

export interface Sender {
  /** How the letter is signed, as "Türkçe|English" or a name. */
  name: string;
  medium: BondMedium;
}
export function senderOf(v: View, r: BondLetter): Sender {
  const c = contactOf(v, r.k);
  const spec = bondLetter(r.s);
  if (UNSIGNED[r.s]) return { name: UNSIGNED[r.s], medium: spec.m };
  return { name: contactName(c), medium: spec.m };
}
/** Who that is to the lab; for former members, where they are now. */
export function roleOf(v: View, r: BondLetter, pick: I18n["pick"]): string | undefined {
  if (UNSIGNED[r.s]) return undefined;
  const role = ROLES[bondLetter(r.s).by];
  return role ? pick(role) : whereText(v, contactOf(v, r.k), pick);
}

/** Where somebody is now, as a phrase that may contain `{lab}`. */
export function whereIs(c: BondContact): string {
  if (c.status === "near" && c.student !== undefined) return WHERE.stayed;
  if (c.status === "rival") return c.flags.friendly !== undefined ? WHERE.friendly : WHERE.rival;
  if (c.status === "away" && c.lab === undefined) return WHERE.elsewhere;
  return WHERE[c.status];
}
export const whereText = (v: View, c: BondContact, pick: I18n["pick"]) =>
  format(pick(whereIs(c)), { lab: c.lab === undefined ? "" : labName(v, c.lab) });

export const warmthText = (c: BondContact) => WARMTH.find(([from]) => c.warmth >= from)![1];

export interface Moment { t: number; text: string; q?: number }
/** What may be shown about a real scientist: neutral game records only. */
const NEUTRAL = new Set(["join", "paper", "lead", "y5", "y10", "y25", "prize", "course", "back", "left"]);

/** The shared moments of one member of staff, oldest first. */
export function momentsOf(r: BondRecord): Moment[] {
  const invented = isInvented(r.id);
  return r.moments
    .filter(([what]) => MOMENTS[what] && (invented || NEUTRAL.has(what)))
    .map(([what, t, q]) => ({
      t,
      q,
      text: MOMENTS[what === "left" && invented && r.how && MOMENTS[r.how] ? r.how : what],
    }))
    .sort((a, b) => a.t - b.t);
}
export const recordOfSlot = (v: View, slot: number): BondRecord | undefined =>
  bondState(v.lab)?.people[member(v.lab.institute, slot).id];

/** What a reply costs and changes, in words. */
export function effectsOf(o: BondOption, { pick, money }: Pick<I18n, "pick" | "money">): string[] {
  const signed = (n: number) => (n > 0 ? "+" : "−") + Math.abs(n);
  return [
    ...(o.c ? [money(-o.c)] : []),
    ...(o.act ? [pick(ACTS[o.act])] : []),
    ...(o.f && MARKS[o.f] ? [pick(MARKS[o.f])] : []),
    ...(o.rep ? [pick(UI.fame) + " " + signed(o.rep)] : []),
    ...(o.m ? [pick(UI.motivation) + " " + signed(o.m)] : []),
    ...(o.tire ? [pick(UI.tire) + " " + signed(o.tire)] : []),
    ...(o.w ? [pick(o.w > 0 ? UI.closer : UI.apart)] : []),
  ];
}

/** For an obituary: what is left of the time together. */
export function remainsOf(v: View, c: BondContact, { pick, year }: Pick<I18n, "pick" | "year">): string[] {
  const s = bondState(v.lab)!;
  const r = c.id === undefined ? undefined : s.people[c.id];
  const written = s.letters.filter((x) => x.k === c.k && bondLetter(x.s).need !== "end").length;
  return [
    ...(r?.moments[0] ? [format(pick(UI.hired), { year: year(r.moments[0][1]) })] : []),
    ...(c.student !== undefined ? [format(pick(UI.trained), { year: year(c.met) })] : []),
    ...(r?.papers ? [format(pick(UI.papersShared), { n: r.papers })] : []),
    ...(written ? [format(pick(UI.lettersShared), { n: written })] : []),
  ];
}

/** A paper as people name it: the subject without its field. */
export const shortTitle = (topic: string) => topic.split(" · ").slice(1).join(" · ") || topic;

/** Letters speak in the tone the two people have reached. */
export function toneOf(c: BondContact): "fond" | "formal" {
  return c.warmth >= 2 || c.role === "teacher" ? "fond" : "formal";
}
