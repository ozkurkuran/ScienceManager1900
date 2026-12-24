// Weekly operations for science careers.
import {atDesk,distance} from "./floor";
import { b } from "../content";
import type { Command, Lab, Scientist, World } from "../contracts";
import { goalMet } from "./management";
import { member, fieldOf } from "./academy";
import { random } from "./math";
import { onStaffDeparted } from "./institution";
import { settle, settledWeeks } from "./features/shared";

export const OPS = {
  /** Weeks a postponed proposal stays hidden. */
  postponeWeeks: 8,
  /** Shelved-until week used for a declined proposal. */
  declined: 1_000_000,
  /** Condition lost per week a device runs a project. */
  wearPerWeek: 1,
  /** Condition after a repair (a calibration restores 100). */
  repairedCondition: 70,
  /** Contract length for new hires and renewals, in weeks. */
  contractWeeks: 156,
  /** A renewal decision opens this many weeks before the contract ends. */
  renewalWindow: 8,
  /** Renewal bonus, in weeks of the post's salary. */
  renewalWeeks: 4,
  /** Counter-offer bonus, in weeks of the post's salary. */
  counterWeeks: 8,
  /** Weeks a rival's offer stays open. */
  offerWeeks: 4,
  /** Offers are considered every this many weeks. */
  offerEvery: 4,
  /** Motivation below this can draw rival offers. */
  offerBelow: 50,
  startMotivation: 70,
  hireMotivation: 60,
  tiredAt: 60,
  lowMotivation: 40,
  /** Renewed careers: weeks without rival offers after a counter-offer or a renewal. */
  counterPeace: 104,
  renewalPeace: 52,
  /** Renewed careers: a paid counter-offer lifts motivation to at least this and grants leave. */
  counterMotivation: 80,
  counterRest: 40,
  counterLoyalty: 5,
} as const;

export const isOps = (w: Pick<World, "operations">) => w.operations === 1;

// ---------- Devices ----------
type Device = Lab["devices"][number];
export const condition = (z: Device) => z.condition ?? 100;
/** Worn devices break more often: up to three times at condition 0. */
export const wearBreakFactor = (z: Device) => 1 + (100 - condition(z)) / 50;
/** Worn devices read noisier: up to 1.5 times at condition 0. */
export const wearNoiseFactor = (z: Device) => 1 + (100 - condition(z)) / 200;
export function wear(z: Device) {
  z.condition = Math.max(0, condition(z) - OPS.wearPerWeek);
}
export function service(z: Device, t: number, kind: string) {
  z.condition =
    kind === "repair"
      ? Math.max(condition(z), OPS.repairedCondition)
      : 100;
  z.serviced = t;
}

// ---------- Staff ----------
export const motivation = (p: Scientist) => p.motivation ?? OPS.startMotivation;
export const fatigue = (p: Scientist) => p.fatigue ?? 0;
const clamp = (n: number) => Math.max(0, Math.min(100, n));
export const isTired = (p: Scientist) => fatigue(p) >= OPS.tiredAt;
export const isUnmotivated = (p: Scientist) =>
  motivation(p) < OPS.lowMotivation;
/** Team output factor from the members' fatigue and motivation. */
export function vigor(l: Lab, team: number[]) {
  const s = l.institute;
  if (!s || !team.length) return 1;
  return (
    team.reduce((sum, i) => {
      const p = member(s, i);
      return (
        sum + (isTired(p) ? 0.85 : 1) * (isUnmotivated(p) ? 0.9 : 1)
      );
    }, 0) / team.length
  );
}
export const salaryOf = (slot: number) => b.salary[slot - 1] ?? 0;
export const renewalCost = (slot: number) => OPS.renewalWeeks * salaryOf(slot);
export const counterCost = (slot: number) => OPS.counterWeeks * salaryOf(slot);

/** Qualitative risk that a rival approaches this person (no percentages). */
export function offerRisk(p: Scientist): "low" | "medium" | "high" {
  const m = motivation(p) + (p.loyalty ?? 0);
  return m >= OPS.offerBelow ? "low" : m >= 30 ? "medium" : "high";
}

export function signContract(p: Scientist, t: number, hired: boolean) {
  p.contract = t + OPS.contractWeeks;
  if (hired) {
    p.motivation = OPS.hireMotivation;
    p.fatigue = 0;
    delete p.loyalty;
    delete p.counterAtWorkWeek;
  }
  delete p.offer;
}

type Emit = (kind: string, q?: number, weight?: number) => void;

/** A researcher leaves: free their post and pause work that loses its whole team. */
export function leave(l: Lab, slot: number) {
  delete member(l.institute,slot).desk;
  delete member(l.institute,slot).waypoint;
  if (l.institute.posts) delete l.institute.posts[slot];
  l.staff = l.staff.filter((n) => n !== slot);
  for (const p of l.projects) {
    if (!p.team.includes(slot)) continue;
    p.team = p.team.filter((n) => n !== slot);
    if (!p.team.length && p.status === "active") p.status = "paused";
  }
}

/**
 * Weekly staff upkeep for the player's institute: fatigue, motivation,
 * contract ends and rival offers. `working` holds the slots that ran a
 * project this week.
 */
export function staffWeek(w: World, l: Lab, working: Set<number>, emit: Emit) {
  const s = l.institute;
  if (!s) return;
  for (const slot of [...l.staff]) {
    const p = member(s, slot);
    // An agreement (renewed careers) keeps rivals away and long hours bearable.
    const calm = settledWeeks(l, slot, w.t) > 0;
    const busy = working.has(slot);
    const resting = !busy && atDesk(l,slot) && fatigue(p)>0;
    // A weekly exchange between nearby team members. Never stack per neighbour.
    const exchange = busy && atDesk(l,slot) && l.projects.some(project=>
      project.status==="active" && project.team.includes(slot) && project.team.some(other=>
        other!==slot && working.has(other) && atDesk(l,other) &&
        distance(p.desk!,member(s,other).desk!)===1));
    p.fatigue = clamp(fatigue(p) + (busy ? 3 : resting ? -12 : -8));
    p.motivation = clamp(
      motivation(p) + Number(exchange) + (busy ? 0 : resting ? 1 : -1) - (isTired(p) && !calm ? 1 : 0),
    );
    if (l.management && w.t % 4 === 0) {
      const project = busy && l.projects.find(x => x.status === "active" && x.team.includes(slot));
      const fulfilled = project && goalMet(p,project,fieldOf(project.q,true));
      if (fulfilled) encourage(p,2);
      p.loyalty = Math.min(20,Math.max(0,(p.loyalty??0)+(fulfilled?2:busy?1:-1)));
    }
    if (!slot) continue; // The founder has no contract and takes no offers.
    if (p.offer && p.offer.due <= w.t) {
      delete p.offer;
      const spec = p.specialty;
      leave(l, slot);
      onStaffDeparted(l, slot, "offer_left", w.t, spec);
      emit("left", -1, 95);
      continue;
    }
    if (p.contract !== undefined) {
      if (p.contract <= w.t) {
        delete p.contract;
        const spec = p.specialty;
        leave(l, slot);
        onStaffDeparted(l, slot, "contract_end", w.t, spec);
        emit("left", -1, 95);
        continue;
      }
      if (p.contract - w.t === OPS.renewalWindow) emit("contract", -1, 92);
    }
    if (
      !p.offer &&
      !calm &&
      w.t % OPS.offerEvery === 0 &&
      motivation(p) + (p.loyalty??0) < OPS.offerBelow &&
      random(w.seed, "offer", w.t, slot) < (OPS.offerBelow - motivation(p) - (p.loyalty??0)) / 100
    ) {
      const rivals = w.labs.filter((x) => x.id !== l.id && !x.dead);
      if (!rivals.length) continue;
      const from =
        rivals[Math.floor(random(w.seed, "offer/lab", w.t, slot) * rivals.length)];
      p.offer = { lab: from.id, due: w.t + OPS.offerWeeks };
      emit("offer", -1, 95);
    }
  }
}

/** Motivation rewards for events the person took part in. */
export function encourage(p: Scientist, amount: number) {
  p.motivation = clamp(motivation(p) + amount);
}

// ---------- Commands ----------
type Add = (type: string, args?: Partial<Command>, price?: number) => void;

/** Operations commands that are legal for the player's institute now. */
export function operationActions(
  l: Lab,
  t: number,
  available: number[],
  add: Add,
) {
  const started = new Set(l.projects.map((p) => p.q));
  for (const q of available)
    if (!started.has(q)) {
      add("decline", { q });
      add("postpone", { q });
    }
  for (const p of l.projects) if (p.status === "active") add("pause", { q: p.q });
  // Author order follows the team; the first member leads the paper.
  for (const p of l.projects)
    if (p.status === "active")
      for (const i of p.team.slice(1)) add("lead", { q: p.q, i });
  const s = l.institute;
  if (!s) return;
  for (const slot of l.staff) {
    if (!slot) continue;
    const p = member(s, slot);
    if (p.offer) {
      add("counter", { i: slot }, counterCost(slot));
      add("release", { i: slot });
    }
    if (p.contract !== undefined && p.contract - t <= OPS.renewalWindow)
      add("renew", { i: slot }, renewalCost(slot));
  }
}

type Book = (kind: string, amount: number) => void;
/** Applies an operations command; returns false for other command types. */
export function operationCommand(
  w: World,
  l: Lab,
  c: Command,
  book: Book,
  emit: Emit,
  /** Renewed careers: agreements hold for a while instead of buying a few weeks. */
  lasting = false,
) {
  const { q = 0, i = 0 } = c;
  const p = l.projects.find((x) => x.q === q);
  const person = i ? member(l.institute, i) : undefined;
  switch (c.type) {
    case "decline":
    case "postpone":
      l.shelved ??= {};
      l.shelved[q] =
        c.type === "decline" ? OPS.declined : w.t + OPS.postponeWeeks;
      if (l.drafts) delete l.drafts[q];
      return true;
    case "pause":
      p!.status = "paused";
      emit("paused", q, 60);
      return true;
    case "lead":
      p!.team = [i, ...p!.team.filter((x) => x !== i)];
      return true;
    case "retool":
      // Readings so far stay; partial progress toward the next reading is lost.
      p!.d = c.d!;
      p!.m = c.m!;
      p!.effort = 0;
      emit("retooled", q, 60);
      return true;
    case "renew":
      book("renew", -renewalCost(i));
      person!.contract = Math.max(person!.contract ?? w.t, w.t) + OPS.contractWeeks;
      encourage(person!, 10);
      if (lasting) settle(l, i, w.t + OPS.renewalPeace);
      emit("renewed", -1, 60);
      return true;
    case "counter":
      book("counter", -counterCost(i));
      person!.counterAtWorkWeek = person!.weeks;
      delete person!.offer;
      if (lasting) {
        person!.motivation = Math.max(OPS.counterMotivation, clamp(motivation(person!) + 15));
        person!.fatigue = clamp(fatigue(person!) - OPS.counterRest);
        person!.loyalty = Math.min(20, (person!.loyalty ?? 0) + OPS.counterLoyalty);
        settle(l, i, w.t + OPS.counterPeace);
      } else encourage(person!, 15);
      emit("countered", -1, 60);
      return true;
    case "release":
      delete person!.offer;
      leave(l, i);
      emit("left", -1, 80);
      return true;
  }
  return false;
}

/** Proposals the player has not shelved for now. */
export const unshelved = (l: Lab, t: number, available: number[]) =>
  l.shelved ? available.filter((q) => !(l.shelved![q] > t)) : available;
