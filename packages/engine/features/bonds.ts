import type { Command, Lab, World } from "../../contracts";
import { member } from "../academy";
import { councilCommand } from "../council";
import { fatigue } from "../operations";
import type { View } from "../index";
import { bondLetter, type BondAct, type BondOption } from "./bondsLetters";
import { bondSeat, bondStudent, cheer, postWeek, tireHead } from "./bondsPost";
import {
  addContact, bondState, endRivalry, lifeEnd, openBonds, someLab, toRival, trackBonds,
  type BondContact, type BondLetter, type BondsState,
} from "./bondsState";
import type { Feature, FeatureHooks } from "./types";

export { bondName, isWomanName, BOND_NAME_COUNT } from "./bondsNames";
export { bondLetters, bondLetter } from "./bondsLetters";
export type { BondAct, BondLetterSpec, BondMedium, BondOption, BondWriter } from "./bondsLetters";
export { BOND_REPLY_WEEKS, bondSeat } from "./bondsPost";
export { BOND_PUSH, bondState, bondYears, canWrite, isInvented, partingWarmth, pushOf } from "./bondsState";
export type {
  BondContact, BondLeaving, BondLetter, BondMoment, BondRecord, BondsState, BondStatus,
} from "./bondsState";

const REST = 40;
const YEAR = 52;

/** Why a reply is not possible now; undefined when it is. */
export function bondBlocked(l: Lab, t: number, r: BondLetter, x: number): "gone" | "cash" | "seat" | undefined {
  const o = bondLetter(r.s).o?.[x];
  const c = bondState(l)!.contacts[r.k];
  if (!o || r.x !== undefined || (r.due ?? -1) <= t) return "gone";
  if ((o.c ?? 0) > l.cash) return "cash";
  if ((o.act === "student" || o.act === "protege") && bondSeat(l) === undefined) return "seat";
  if (o.act === "keep" || o.act === "place") {
    const found = bondStudent(l, c);
    if (!found || found.row.dest !== undefined || found.row.due > t) return "gone";
  }
  return undefined;
}

function valid(v: View, c: Command): boolean {
  const r = bondState(v.lab)?.letters[c.i as number];
  if (!r || !Number.isInteger(c.i) || Object.keys(c).length !== 3) return false;
  if ("n" in c) return c.n === 0 && !r.read;
  return Number.isInteger(c.x) && c.x! >= 0 && !bondBlocked(v.lab, v.t, r, c.x!);
}

/** Gives a young person the lab's free student place, without the usual fee. */
function enrol(w: World, l: Lab, c: BondContact, parent?: number) {
  const list = ((l.council ??= {}).students ??= []);
  const id = list.reduce((max, x, i) => Math.max(max, x.id ?? i + 1), 0) + 1;
  list.push({
    id,
    mentor: member(l.institute, bondSeat(l)!).id,
    ...(parent === undefined ? {} : { parentStudentId: parent }),
    started: w.t,
    due: w.t + 26 - (l.history?.training ?? 0),
  });
  c.role = "student";
  c.student = id;
  c.status = "training";
  c.flags.own = w.t;
}

/**
 * A student taken in by letter must not block the only place for good: without a
 * decision for two years after training they find a post themselves.
 */
function release(w: World, l: Lab, s: BondsState, hooks: FeatureHooks) {
  for (const c of s.contacts) {
    if (c.status !== "training" || c.flags.own === undefined) continue;
    const found = bondStudent(l, c);
    if (!found || found.row.dest !== undefined || found.row.due + 2 * YEAR > w.t) continue;
    councilCommand(w, l, { type: "place", i: found.index, d: someLab(w, c.k) ?? 1 }, hooks.book, hooks.view);
  }
}

/** Somebody who knows the lab starts work elsewhere. */
function settle(w: World, c: BondContact) {
  c.role = "student";
  c.away = w.t;
  c.end = lifeEnd(w, c.k, c.met);
  const lab = someLab(w, c.k);
  if (c.warmth < 0 && lab !== undefined) {
    c.flags.placed = w.t;
    return toRival(w, c, lab);
  }
  c.status = "away";
  if (lab !== undefined) c.lab = lab;
}

function perform(w: World, l: Lab, s: BondsState, c: BondContact, act: BondAct, hooks: FeatureHooks) {
  switch (act) {
    case "protege":
      return enrol(w, l, c);
    case "student": {
      const young = addContact(w, s, "student", { sentBy: c.k, warmth: 2 });
      return enrol(w, l, young, c.student);
    }
    case "elsewhere":
      return settle(w, c);
    case "keep":
    case "place": {
      const i = bondStudent(l, c)!.index;
      const command: Command = act === "keep" ? { type: "retain", i } : { type: "place", i, d: someLab(w, c.k) ?? 1 };
      if (act === "place" && c.warmth < 0) c.flags.placed = w.t;
      councilCommand(w, l, command, hooks.book, hooks.view);
      return;
    }
    case "partner": {
      if (c.lab === undefined) return;
      const { partners, relations } = l.institute;
      partners[c.lab] = Math.max(partners[c.lab], w.t + YEAR);
      relations[c.lab] = Math.min(10, relations[c.lab] + 1);
      return;
    }
    case "rest": {
      const slot = l.staff.find((i) => member(l.institute, i).id === c.id);
      if (slot === undefined) return;
      const p = member(l.institute, slot);
      p.fatigue = Math.max(0, fatigue(p) - REST);
      return;
    }
    case "peace":
      endRivalry(w, c, "away");
      return perform(w, l, s, c, "partner", hooks);
    case "leave":
      return settle(w, c);
    case "storm": {
      c.away = w.t;
      c.flags.offer = w.t;
      const lab = someLab(w, c.k);
      if (lab === undefined) c.status = "away";
      else toRival(w, c, lab);
    }
  }
}

function reply(w: World, l: Lab, s: BondsState, r: BondLetter, x: number, hooks: FeatureHooks) {
  const c = s.contacts[r.k];
  const o: BondOption = bondLetter(r.s).o![x];
  r.x = x;
  r.xt = w.t;
  r.read = true;
  if (o.c) hooks.book("bondCost", -o.c);
  c.warmth += o.w;
  if (o.m) cheer(l, o.m);
  if (o.rep) l.rep += o.rep;
  if (o.tire) tireHead(l, o.tire);
  if (o.f) c.flags[o.f] = w.t;
  if (o.act) perform(w, l, s, c, o.act, hooks);
  // A friend who has been hurt often enough starts to compete.
  if (c.status === "away" && c.warmth < 0 && c.lab !== undefined) toRival(w, c, c.lab);
  trackBonds(w, l, s);
}

export const bonds: Feature = {
  valid,
  act(w, l, c, hooks) {
    const s = bondState(l)!;
    const r = s.letters[c.i!];
    if (c.x === undefined) r.read = true;
    else reply(w, l, s, r, c.x, hooks);
  },
  week(w, l, hooks) {
    const s = openBonds(w, l);
    if (w.t % 13 === 0) release(w, l, s, hooks);
    trackBonds(w, l, s);
    postWeek(w, l, s, hooks.news);
  },
};
