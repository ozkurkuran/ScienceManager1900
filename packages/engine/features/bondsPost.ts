import type { Lab, Paper, World } from "../../contracts";
import { member } from "../academy";
import { yearAt } from "../career";
import { random } from "../math";
import { fatigue, isTired } from "../operations";
import { literatureLag } from "../society";
import { bondLetter, bondLetters, type BondLetterSpec, type BondMedium, type BondNeed, type BondWriter } from "./bondsLetters";
import {
  addContact, bondYears, endRivalry,
  type BondContact, type BondLetter, type BondRecord, type BondsState,
} from "./bondsState";
import type { FeatureHooks } from "./types";

/** Weeks a reply is awaited. */
export const BOND_REPLY_WEEKS = 26;
/** An unread letter that asks for a reply stops time once; a plain one never does. */
const ASKS = 92, TELLS = 62;
const FIRST_WEEKS = 60;
/** The same person does not write twice within this time, unless something happened. */
const BETWEEN = 40;
const RETRY = 13;
const SETTLE = 6;
const RETIRES = 14;

const PEOPLE = new Set<BondWriter>(["grad", "kept", "alum", "rival", "near", "retired", "ending"]);
export const BOND_NEWS: Record<BondMedium, string> = {
  letter: "bondLetter", wire: "bondWire", phone: "bondPhone", mail: "bondMail", note: "bondNote",
};

type Facts = Pick<BondLetter, "q" | "who">;
interface Context { w: World; l: Lab; s: BondsState; year: number }

/** Weeks until the next ordinary letter; the early years bring more post. */
export function bondGap(seed: string, t: number, year: number) {
  const [base, spread] = year < 1910 ? [38, 28] : year < 1950 ? [44, 30] : [62, 42];
  return base + Math.floor(random(seed, "bond/gap", t) * spread);
}

/** An adviser and a place for one more student, as the council's own rules require. */
export function bondSeat(l: Lab): number | undefined {
  const open = (l.council?.students ?? []).filter((x) => x.dest === undefined);
  if (open.length >= (l.council?.seats ?? 1)) return undefined;
  return l.staff.find((slot) => open.every((x) => x.mentor !== member(l.institute, slot).id));
}
export const bondStudent = (l: Lab, c: BondContact) => {
  const list = l.council?.students ?? [];
  const index = list.findIndex((x, i) => (x.id ?? i + 1) === c.student);
  return index < 0 ? undefined : { index, row: list[index] };
};

const recordOf = (s: BondsState, c: BondContact): BondRecord | undefined =>
  c.id === undefined ? undefined : s.people[c.id];
const slotOfContact = (l: Lab, c: BondContact) =>
  c.id === undefined ? undefined : l.staff.find((slot) => member(l.institute, slot).id === c.id);

const recent = (r: BondRecord | undefined, what: string, t: number): Facts | undefined => {
  const m = r?.moments.find((x) => x[0] === what && t - x[1] <= 60);
  return m && { q: m[2] };
};

function latest(papers: Paper[], fits: (p: Paper) => boolean): Paper | undefined {
  for (let i = papers.length - 1; i >= 0; i--) if (fits(papers[i])) return papers[i];
  return undefined;
}

/** The facts a letter speaks about; undefined when they do not hold now. */
const NEEDS: Record<BondNeed, (x: Context, c?: BondContact) => Facts | undefined> = {
  paper: ({ w }) => {
    const p = latest(w.papers, (r) => r.a === 0 && r.t + 2 <= w.t);
    return p && { q: p.q };
  },
  noPaper: ({ w }) => (w.t >= FIRST_WEEKS && w.papers.every((p) => p.a !== 0) ? {} : undefined),
  seat: ({ w, l }) =>
    bondSeat(l) !== undefined && (w.t >= 312 || w.papers.filter((p) => p.a === 0).length >= 5) ? {} : undefined,
  theirs: (x, c) => rivalPaper(x, c!, false),
  clash: (x, c) => rivalPaper(x, c!, true),
  vacant: ({ l }, c) => {
    if (c!.id === undefined) return undefined;
    const slot = c!.id % 7;
    return !l.staff.includes(slot) && (l.institute.regularPosts?.[slot] ?? l.institute.generation * 7 + slot) === c!.id
      ? {} : undefined;
  },
  tired: ({ l, s }, c) => {
    const slot = slotOfContact(l, c!);
    if (slot === undefined || !isTired(member(l.institute, slot))) return undefined;
    return (recordOf(s, c!)?.tired ?? 0) >= 8 ? {} : undefined;
  },
  first: ({ w, s }, c) => recent(recordOf(s, c!), "paper", w.t),
  y5: ({ w, s }, c) => recent(recordOf(s, c!), "y5", w.t),
  y10: ({ w, s }, c) => recent(recordOf(s, c!), "y10", w.t),
  y25: ({ w, s }, c) => recent(recordOf(s, c!), "y25", w.t),
  counter: ({ w, s }, c) => recent(recordOf(s, c!), "counter", w.t),
  prize: ({ w, s }, c) => recent(recordOf(s, c!), "prize", w.t),
  lost: ({ w, s }) => {
    const c = s.contacts.find((x) => x.status === "gone" && x.warmth > 0 && w.t - (x.end ?? 0) > bondYears(3));
    return c && { who: c.k };
  },
  grad: ({ w, l }, c) => {
    const found = bondStudent(l, c!);
    return found && found.row.dest === undefined && found.row.due <= w.t ? {} : undefined;
  },
  end: ({ w }, c) => (c!.end !== undefined && c!.end <= w.t ? { who: c!.k } : undefined),
};

/** A paper their present lab really published after they went there, and already in print here. */
function rivalPaper({ w, s, year }: Context, c: BondContact, both: boolean): Facts | undefined {
  if (c.lab === undefined) return undefined;
  const known = w.t - literatureLag(true, year);
  const own = both ? new Set(w.papers.filter((p) => p.a === 0).map((p) => p.q)) : undefined;
  const p = latest(
    w.papers,
    (r) =>
      r.a === c.lab && r.t > (c.away ?? c.met) && r.t <= known && w.t - r.t <= 104 &&
      (!own || own.has(r.q)) && s.letters.every((x) => x.k !== c.k || x.q !== r.q),
  );
  return p && { q: p.q };
}

const alive = (c: BondContact) => c.status !== "gone";
/** Does this person write letters of this kind now? */
function writes(by: BondWriter, c: BondContact, t: number): boolean {
  switch (by) {
    case "grad": return c.status === "training";
    case "kept": return c.status === "near" && c.student !== undefined;
    case "near": return c.status === "near" && c.id !== undefined;
    case "alum": return c.status === "away";
    case "rival": return c.status === "rival";
    case "retired": return c.status === "retired";
    case "ending": return c.status !== "circle" && c.end !== undefined && c.end <= t && alive(c);
    default: return c.role === by && c.status === "circle";
  }
}

function suits(spec: BondLetterSpec, c: BondContact, t: number) {
  const { warm, after } = spec;
  if (warm && (c.warmth < warm[0] || c.warmth > warm[1])) return false;
  if (spec.trait !== undefined && c.trait !== spec.trait) return false;
  if (spec.age && t - c.met < bondYears(spec.age)) return false;
  if (spec.gone && t - (c.away ?? t) < bondYears(spec.gone)) return false;
  if (spec.not && c.flags[spec.not] !== undefined) return false;
  if (after && !(t - (c.flags[after[0]] ?? Infinity) >= after[1])) return false;
  if (c.end !== undefined && c.end <= t && spec.need !== "end") return false;
  return spec.pri === 2 || c.last === undefined || t - c.last >= BETWEEN;
}

interface Draft { spec: BondLetterSpec; c?: BondContact; facts: Facts }

function drafts(x: Context, due: boolean): Draft[] {
  const { w, s, year } = x;
  const sent = new Set(s.letters.map((r) => r.s));
  const waiting = s.letters.some((r) => r.due !== undefined && r.x === undefined);
  const out: Draft[] = [];
  for (const spec of bondLetters) {
    if ((spec.pri === 2) !== due || year < spec.y[0] || year > spec.y[1] || sent.has(spec.id)) continue;
    // One open question at a time.
    if (waiting && spec.o && !due) continue;
    const writers = s.contacts.filter((c) => writes(spec.by, c, w.t));
    const known = PEOPLE.has(spec.by) || s.contacts.some((c) => c.role === spec.by);
    const people: (BondContact | undefined)[] = known || !spec.intro ? writers : [undefined];
    for (const c of people) {
      if (c && !suits(spec, c, w.t)) continue;
      const facts = spec.need ? NEEDS[spec.need](x, c) : {};
      if (facts) {
        out.push({ spec, c, facts });
        break;
      }
    }
  }
  return out;
}

function send(x: Context, d: Draft, news: FeatureHooks["news"]) {
  const { w, l, s } = x;
  const { spec, facts } = d;
  const c = d.c ?? addContact(w, s, spec.by);
  if (!d.c && spec.by === "teacher") c.end = w.t + bondYears(7 + random(w.seed, "bond/end", c.k) * 6);
  if (!d.c && spec.by === "chess") c.end = w.t + bondYears(32 + random(w.seed, "bond/end", c.k) * 12);
  s.letters.push({
    i: s.letters.length,
    t: w.t,
    s: spec.id,
    k: c.k,
    ...(facts.q === undefined ? {} : { q: facts.q }),
    ...(facts.who === undefined ? {} : { who: facts.who }),
    ...(spec.o ? { due: w.t + BOND_REPLY_WEEKS } : {}),
  });
  c.last = w.t;
  c.flags[spec.id] = w.t;
  if (spec.rep) l.rep += spec.rep;
  if (spec.team) cheer(l, spec.team);
  if (spec.need === "end") endRivalry(w, c, "gone");
  s.next = Math.max(s.next, w.t + bondGap(w.seed, w.t, x.year));
  news(spec.o ? "bondReply" : BOND_NEWS[spec.m], spec.o ? ASKS : TELLS);
}

/** Team motivation, for good and bad news alike. */
export function cheer(l: Lab, amount: number) {
  for (const slot of l.staff) {
    const p = member(l.institute, slot);
    p.motivation = Math.max(0, Math.min(100, (p.motivation ?? 70) + amount));
  }
}
export function tireHead(l: Lab, amount: number) {
  const p = member(l.institute, 0);
  p.fatigue = Math.max(0, Math.min(100, fatigue(p) + amount));
}

/** People age even when nobody writes about it. */
function age({ w, l, s }: Context) {
  for (const c of s.contacts) {
    if (c.id !== undefined && c.end === undefined && (c.status === "away" || c.status === "rival")) {
      const slot = c.id % 7;
      if ((l.institute.regularPosts?.[slot] ?? c.id) !== c.id)
        c.end = w.t + bondYears(6 + random(w.seed, "bond/end", c.k) * 16);
    }
    if (c.end === undefined || !alive(c)) continue;
    if (c.status === "near" && c.student !== undefined && c.end - w.t <= bondYears(RETIRES)) c.status = "retired";
    if ((c.status === "away" || c.status === "rival") && c.end - w.t <= bondYears(RETIRES)) endRivalry(w, c, "retired");
    // No obituary fits any more: the record closes quietly.
    if (c.end + 26 <= w.t) endRivalry(w, c, "gone");
  }
}

/** Ends questions nobody answered. Ignoring a letter you have read cools the writer a little. */
function lapse({ w, l, s }: Context) {
  for (const r of s.letters) {
    if (r.due === undefined || r.x !== undefined) continue;
    const c = s.contacts[r.k];
    const settled = bondLetter(r.s).by === "grad" && bondStudent(l, c)?.row.dest !== undefined;
    if (!settled && r.due > w.t) continue;
    r.x = -1;
    r.xt = w.t;
    if (!settled && r.read) c.warmth--;
  }
}

/** The weekly post: at most one letter, at most one open question. */
export function postWeek(w: World, l: Lab, s: BondsState, news: FeatureHooks["news"]) {
  const x: Context = { w, l, s, year: yearAt(w.t) };
  lapse(x);
  if (w.t % 13 === 0) age(x);
  // An older career that has just been loaded gets a few quiet weeks first.
  if (s.since > 1 && w.t - s.since < SETTLE) return;
  const last = s.letters.at(-1);
  if (!last || w.t - last.t >= 6) {
    const urgent = drafts(x, true)[0];
    if (urgent) return send(x, urgent, news);
  }
  if (w.t < s.next || !w.papers.some((p) => p.a === 0 && p.t + 2 <= w.t)) return;
  const list = drafts(x, false);
  if (!list.length) {
    s.next = w.t + RETRY;
    return;
  }
  const quiet = s.letters.slice(-2).every((r) => r.due === undefined);
  const weight = (d: Draft) => (d.spec.pri ? 4 : 1) * (d.spec.o ? (quiet ? 0.9 : 0.25) : 1);
  let draw = random(w.seed, "bond/pick", w.t) * list.reduce((n, d) => n + weight(d), 0);
  send(x, list.find((d) => (draw -= weight(d)) < 0) ?? list[0], news);
}
