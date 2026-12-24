import type { Lab, Paper, World } from "../../contracts";
import { member } from "../academy";
import { yearAt } from "../career";
import { isFuturePerson, profileFor } from "../development";
import { random } from "../math";
import { encourage, isTired } from "../operations";
import { bondNameIndex, bondWomanIndex } from "./bondsNames";
import { RESCUE_LEAN } from "./rescue";

/**
 * How somebody left the staff. `period` is the end of a real person's archive
 * period, `cutback` a rescue that made the lab smaller: hard, but nobody's fault.
 */
export type BondLeaving = "dismissed" | "offer" | "release" | "contract" | "retired" | "period" | "cutback";
/** [what, week, topic]: a shared moment, taken from an event that really happened in this career. */
export type BondMoment = [string, number, number?];

/** What the lab remembers about one member of the staff, real or invented. Facts only. */
export interface BondRecord {
  id: number;
  /** Position in `contacts`; only invented people have one. */
  k?: number;
  /** Week they were hired; unknown for people already there when an older career was loaded. */
  hired?: number;
  left?: number;
  how?: BondLeaving;
  /** Papers from this lab with this person as an author. */
  papers: number;
  /** Weeks spent tired. */
  tired: number;
  prizes: number;
  /** Rival offers the player answered with a bonus. */
  paid: number;
  moments: BondMoment[];
  /** Last week's snapshot, to tell afterwards how somebody left. */
  offer?: { lab: number; due: number };
  counter?: number;
  training?: number;
}

/**
 * circle: knows the lab from outside · training: student · near: on the staff or a
 * graduate who stayed · away: works elsewhere · rival: competes from a rival lab.
 */
export type BondStatus = "circle" | "training" | "near" | "away" | "rival" | "retired" | "gone";

/** An invented person who may write. Real scientists never become a contact. */
export interface BondContact {
  k: number;
  role: string;
  /** Position in the invented names; staff keep the name they have in the game. */
  name: number;
  /** Scientist.id for invented staff, StudentRecord id for students. */
  id?: number;
  student?: number;
  /** Position of the former student who sent this one. */
  sentBy?: number;
  trait: number;
  warmth: number;
  status: BondStatus;
  lab?: number;
  /** Extra research speed (tenths of a percent) their present lab has because of them. */
  push?: number;
  met: number;
  /** Week they left the lab. */
  away?: number;
  /** Week their life ends. */
  end?: number;
  last?: number;
  flags: Record<string, number>;
}

export interface BondLetter {
  i: number;
  t: number;
  /** Id in `bondLetters`. */
  s: string;
  k: number;
  /** Topic the letter speaks about, and the lab that published it. */
  q?: number;
  /** Another contact it mentions. */
  who?: number;
  read?: true;
  /** Chosen reply; -1 = it stayed unanswered. */
  x?: number;
  xt?: number;
  due?: number;
}

/** Letters and careers of the people the player trained. */
export interface BondsState {
  since: number;
  people: Record<number, BondRecord>;
  contacts: BondContact[];
  letters: BondLetter[];
  /** Next week an ordinary letter may arrive. */
  next: number;
  /** Papers and prizes already counted. */
  seen: [number, number];
}

const WEEKS = 365.25 / 7;
export const bondYears = (years: number) => Math.round(years * WEEKS);
/** Tired weeks that make a stretch worth remembering. */
export const BOND_TIRED = 26;
/** One former member adds 2 hundredths to a rival lab's speed; one lab gains at most twice that. */
export const BOND_PUSH = 20;
const PUSH_LIMIT = 40;
/** Contacts per career stay far below these stretches, so no name is used twice. */
const WOMAN_ROLES: Record<string, number> = { teacher: 400, neighbour: 800 };
const MILESTONES = [5, 10, 25];

/**
 * The rule for real people. Staff recruited from the archive carry the names of
 * real scientists: the game keeps neutral records about them (hired, papers,
 * prizes) but never invents words, feelings, grudges, a later life or a death.
 * The head of the lab (slot 0) is the player, so nobody writes in that name.
 */
export const isInvented = (id: number) => !profileFor(id) || isFuturePerson(id);
export const canWrite = (id: number) => isInvented(id) && id % 7 !== 0;

export const bondState = (l: Lab) => l.features?.bonds;

export function openBonds(w: World, l: Lab): BondsState {
  const features = (l.features ??= {});
  if (features.bonds) return features.bonds;
  // A career from before v1.64 starts remembering now; its papers are still known.
  const late = w.t > 1;
  const s: BondsState = {
    since: w.t,
    people: {},
    contacts: [],
    letters: [],
    next: w.t + (late ? 6 : 45),
    seen: [w.papers.length, l.institute.prizes.length],
  };
  if (!late) s.seen = [0, 0];
  return (features.bonds = s);
}

export function addContact(w: World, s: BondsState, role: string, rest: Partial<BondContact> = {}): BondContact {
  const k = s.contacts.length;
  const c: BondContact = {
    k,
    role,
    name: WOMAN_ROLES[role] ? bondWomanIndex(w.seed, k, WOMAN_ROLES[role]) : bondNameIndex(w.seed, k),
    trait: Math.floor(random(w.seed, "bond/trait", k) * 3),
    warmth: 1,
    status: "circle",
    met: w.t,
    flags: {},
    ...rest,
  };
  s.contacts.push(c);
  return c;
}

const has = (r: BondRecord, what: string) => r.moments.some((m) => m[0] === what);
const remember = (r: BondRecord, what: string, t: number, q?: number) => {
  if (!has(r, what)) r.moments.push(q === undefined ? [what, t] : [what, t, q]);
};

function countPaper(r: BondRecord, p: Paper) {
  r.papers++;
  remember(r, "paper", p.t, p.q);
  if (p.authors?.[0] === r.id && r.moments.every((m) => m[2] !== p.q)) remember(r, "lead", p.t, p.q);
}

/** Sends a contact to compete from a rival lab, with a small, visible effect. */
export function toRival(w: World, c: BondContact, lab: number) {
  c.status = "rival";
  c.lab = lab;
  const rival = w.labs[lab];
  const now = c.push ?? 0;
  const others = pushOf(w.labs[0], lab) - now;
  const push = Math.min(BOND_PUSH, Math.max(0, PUSH_LIMIT - others));
  rival.competition = (rival.competition ?? 0) + push - now;
  c.push = push;
}
export function endRivalry(w: World, c: BondContact, status: BondStatus) {
  if (c.push && c.lab !== undefined) {
    const rival = w.labs[c.lab];
    rival.competition = (rival.competition ?? 0) - c.push;
  }
  delete c.push;
  c.status = status;
}
/** What former members add to one rival lab, in tenths of a percent. */
export const pushOf = (l: Lab, lab: number) =>
  (bondState(l)?.contacts ?? []).reduce((n, c) => n + (c.lab === lab ? (c.push ?? 0) : 0), 0);

export function someLab(w: World, k: number): number | undefined {
  const alive = w.labs.filter((x) => x.id && !x.dead);
  return alive.length ? alive[Math.floor(random(w.seed, "bond/lab", k) * alive.length)].id : undefined;
}

/** The end of a life lies 45 to 60 years after the acquaintance began. */
export const lifeEnd = (w: World, k: number, met: number) =>
  met + bondYears(45 + random(w.seed, "bond/end", k) * 15);

function person(w: World, l: Lab, s: BondsState, slot: number) {
  const p = member(l.institute, slot);
  let r = s.people[p.id];
  if (!r) {
    r = s.people[p.id] = { id: p.id, papers: 0, tired: 0, prizes: 0, paid: 0, moments: [], counter: p.counterAtWorkWeek, training: p.training };
    if (s.since === w.t && w.t > 1) {
      for (const paper of w.papers.slice(0, s.seen[0]))
        if (paper.a === 0 && paper.authors?.includes(p.id)) countPaper(r, paper);
    } else {
      r.hired = Math.max(0, w.t - 1);
      remember(r, "join", r.hired);
    }
    if (canWrite(p.id)) {
      const c = addContact(w, s, "staff", { id: p.id, trait: p.trait, status: "near", met: r.hired ?? r.moments[0]?.[1] ?? w.t });
      r.k = c.k;
    }
  }
  if (r.left !== undefined) comeBack(w, l, s, r, slot);
  if (p.counterAtWorkWeek !== r.counter) {
    r.counter = p.counterAtWorkWeek;
    if (r.counter !== undefined) {
      r.paid++;
      remember(r, "counter", w.t);
    }
  }
  if (p.training !== r.training) {
    r.training = p.training;
    if (p.training > w.t) remember(r, "course", w.t);
  }
  if (isTired(p) && ++r.tired === BOND_TIRED) remember(r, "tired", w.t);
  r.offer = p.offer && { ...p.offer };
  const from = r.hired ?? r.moments[0]?.[1];
  if (from !== undefined)
    for (const years of MILESTONES)
      if (w.t >= from + bondYears(years)) remember(r, "y" + years, from + bondYears(years));
}

/** Somebody who had left is hired again. */
function comeBack(w: World, l: Lab, s: BondsState, r: BondRecord, slot: number) {
  // Years together do not count the time apart.
  if (r.hired !== undefined) r.hired += w.t - r.left!;
  delete r.left;
  delete r.how;
  r.moments = r.moments.filter((m) => m[0] !== "back" && m[0] !== "left");
  remember(r, "back", w.t);
  if (r.k === undefined) return;
  const c = s.contacts[r.k];
  endRivalry(w, c, "near");
  delete c.lab;
  delete c.away;
  delete c.end;
  for (const how of Object.keys(PARTING)) delete c.flags[how];
  c.warmth = Math.max(1, c.warmth);
  if (c.flags.welcome !== undefined && w.t - c.flags.welcome <= 104) {
    const p = member(l.institute, slot);
    p.loyalty = Math.max(p.loyalty ?? 0, 10);
    encourage(p, 10);
  }
}

function howLeft(w: World, l: Lab, r: BondRecord): BondLeaving {
  const profile = profileFor(r.id);
  if (profile && profile.end < yearAt(w.t)) return "period";
  const slot = r.id % 7;
  if (!profile && (l.institute.regularPosts?.[slot] ?? r.id) !== r.id) return "retired";
  if (r.offer) return r.offer.due <= w.t ? "offer" : "release";
  const p = l.institute.historical?.[r.id] ?? l.institute.people[r.id];
  if (p?.contract === undefined) return "contract";
  const rescue = l.features?.rescue?.chapter;
  return rescue?.path === RESCUE_LEAN && w.t - rescue.from <= 1 ? "cutback" : "dismissed";
}

const PARTING: Record<BondLeaving, number> = {
  dismissed: -2, offer: -2, contract: -1, release: 1, retired: 1, period: 0, cutback: 0,
};
/** Goodwill of an invented member of staff at the door; every part is a real event. */
export const partingWarmth = (r: BondRecord, how: BondLeaving, weeks: number) =>
  Math.min(2, Math.floor(r.papers / 4)) +
  Math.min(1, r.prizes) +
  Math.min(1, r.paid) +
  (weeks >= bondYears(10) ? 1 : 0) -
  Math.min(2, Math.floor(r.tired / BOND_TIRED)) +
  PARTING[how];

function depart(w: World, l: Lab, s: BondsState, r: BondRecord) {
  const how = howLeft(w, l, r);
  r.left = w.t;
  r.how = how;
  remember(r, "left", w.t);
  if (r.k !== undefined) {
    const c = s.contacts[r.k];
    c.away = w.t;
    c.flags[how] = w.t;
    c.warmth += partingWarmth(r, how, w.t - (r.hired ?? c.met));
    // Only somebody whose post has passed on for good can grow old outside the game.
    const lab = r.offer && !w.labs[r.offer.lab].dead ? r.offer.lab : someLab(w, c.k);
    if (how === "retired") {
      c.status = "retired";
      c.end = w.t + bondYears(6 + random(w.seed, "bond/end", c.k) * 16);
    } else if (lab === undefined) c.status = "away";
    else if (c.warmth < 0) toRival(w, c, lab);
    else {
      c.status = "away";
      c.lab = lab;
    }
  }
  delete r.offer;
}

/** Students of the council keep their own records; give each a name and follow the outcome. */
function students(w: World, l: Lab, s: BondsState) {
  (l.council?.students ?? []).forEach((row, index) => {
    const id = row.id ?? index + 1;
    let c = s.contacts.find((x) => x.student === id);
    if (!c) c = addContact(w, s, "student", { student: id, status: "training", met: row.started ?? row.due - 26 });
    if (c.status !== "training" || row.dest === undefined) return;
    const t = row.placedAt ?? w.t;
    c.end = lifeEnd(w, c.k, c.met);
    if (!row.dest) {
      c.status = "near";
      c.flags.kept = t;
      return;
    }
    c.away = t;
    const lab = w.labs[row.dest].dead ? someLab(w, c.k) : row.dest;
    // Some graduates are ambitious and take up the lab's own questions, without ill will.
    const ambitious = random(w.seed, "bond/drive", c.k) < 0.4;
    if (lab === undefined) c.status = "away";
    else if (c.warmth < 0 || ambitious) {
      if (c.warmth >= 0) c.flags.friendly = t;
      c.warmth = c.warmth < 0 ? c.warmth : Math.max(1, c.warmth);
      toRival(w, c, lab);
    } else {
      c.status = "away";
      c.lab = lab;
    }
  });
}

/** Compares this week's lab with what is remembered and writes down what changed. */
export function trackBonds(w: World, l: Lab, s: BondsState) {
  for (const slot of l.staff) person(w, l, s, slot);
  for (const p of w.papers.slice(s.seen[0]))
    if (p.a === 0) for (const id of p.authors ?? []) if (s.people[id]) countPaper(s.people[id], p);
  for (const z of l.institute.prizes.slice(s.seen[1])) {
    const r = z.lab === 0 && z.author !== undefined ? s.people[z.author] : undefined;
    if (!r) continue;
    r.prizes++;
    remember(r, "prize", w.t, z.q);
  }
  s.seen = [w.papers.length, l.institute.prizes.length];
  const present = new Set(l.staff.map((slot) => member(l.institute, slot).id));
  for (const r of Object.values(s.people)) if (r.left === undefined && !present.has(r.id)) depart(w, l, s, r);
  students(w, l, s);
  for (const c of s.contacts) {
    if (c.lab === undefined || !w.labs[c.lab].dead) continue;
    // Their lab closed: no more competition from there.
    if (c.status === "rival") endRivalry(w, c, "away");
    delete c.lab;
  }
}
