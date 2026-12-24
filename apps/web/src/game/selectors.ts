import { teamHandles } from "./delegation";
import { deviceAreas } from "../../../../packages/engine/edition";
import { readyFor,canShare,journalFor, reviewDuration, serviceFee } from "../../../../packages/engine";
import {
  deviceCost,
  marketInventory,
  deviceField,
  deviceYear,
  deviceSigma,
  fits,
  topicField,
  reviewWeeks,
  topicSetup,
  yearAt,
} from "../../../../packages/engine";
/**
 * Pure selectors over the player-knowledge projection (`View`).
 * Rules 2 and 3: nothing here may read the simulation's true world state.
 * Only `View` (from projectView) and public content/balance data are used.
 */
import {
  burn,
  evidence,
  noisy,
  active,
  staffAvailable,
  acceptance,
  lastWeek,
  member,
  scaledAcceptance,
  counterCost,
  renewalCost,
  type View,
} from "../../../../packages/engine";
import { equipment } from "../../../../packages/content/equipment";
import { b, demo, topics, disciplines } from "../../../../packages/content";
import type { Command, Project, News } from "../../../../packages/contracts";

export type EvidenceLevel =
  | "insufficient"
  | "inconclusive"
  | "preliminary"
  | "strong"
  | "reproducible"
  | "verified"
  | "contradicts";

/** Ladder order, lowest to highest. "contradicts" is a side state. */
export const EVIDENCE_LADDER: EvidenceLevel[] = [
  "insufficient",
  "inconclusive",
  "preliminary",
  "strong",
  "reproducible",
  "verified",
];

/** Minimum readings before anything other than "insufficient" is shown. */
const MIN_READINGS = 2;
/** Below this posterior the data contradict the hypothesis. */
export const CONTRADICT_BELOW = 0.1;
/** Independent error groups needed to call strong support reproducible. */
const REPRODUCIBLE_GROUPS = 3;

/**
 * Maps the engine's evidence summary to the qualitative ladder (rule 1).
 * The level is recomputed from the data every week, so it can go down.
 */
export function evidenceLevel(
  data: Project["data"],
  verified = false,
): EvidenceLevel {
  if (data.length < MIN_READINGS) return "insufficient";
  const e = evidence(data);
  if (e.p < CONTRADICT_BELOW) return "contradicts";
  if (e.p < b.pre) return "inconclusive";
  if (!e.strong) return "preliminary";
  if (verified) return "verified";
  return e.groups >= REPRODUCIBLE_GROUPS ? "reproducible" : "strong";
}

/** Level of a published paper, from the public paper record only. */
export function paperLevel(p: View["papers"][number]): EvidenceLevel {
  if (p.p < CONTRADICT_BELOW) return "contradicts";
  if (p.verification) return "verified";
  if (p.p >= b.strong && p.groups >= REPRODUCIBLE_GROUPS) return "reproducible";
  if (p.p >= b.strong && p.groups >= 2) return "strong";
  if (p.p >= b.pre) return "preliminary";
  return "inconclusive";
}

export const isOwnVerified = (v: View, q: number) =>
  v.papers.some((p) => p.a === v.lab.id && p.q === q && p.verification);

export const projectLevel = (v: View, p: Project) =>
  isOwnVerified(v, p.q) ? ("verified" as const) : evidenceLevel(p.data);

/** Weeks of cash at the current weekly outflow; null when not burning. */
export function runway(cash: number, weekly: number): number | null {
  if (weekly <= 0) return null;
  return Math.max(0, Math.floor(cash / weekly));
}

export const currentRunway = (v: View) => runway(v.lab.cash, burn(v.lab));

/** Qualitative likelihood for uncertain outcomes (rule 7). */
export type Likelihood = "likely" | "uncertain" | "unlikely";
export function likelihood(probability: number): Likelihood {
  if (probability >= 0.66) return "likely";
  if (probability >= 0.33) return "uncertain";
  return "unlikely";
}

/** Grant approval chance; the long career depends on reputation and papers. */
export const grantChance = (v: View, i: number) =>
  v.campaign ? scaledAcceptance(v, v.lab.id, acceptance(v.lab, i, v.t)) : b.approval[i];

/** Final week of the current career. */
export const careerEnd = (v: View) => (v.campaign ? lastWeek : b.end);

/** Default question: first available one without a project. */
export const firstOpenQuestion = (v: View) =>
  v.available.find((q) => !v.lab.projects.some((p) => p.q === q)) ??
  v.available[0];

export type Channel = "internal" | "journal" | "letter" | "telegram";
/** Delivery channel of a news item, from what the institute can observe. */
export function channelOf(v: View, n: News): Channel {
  if (n.source === v.lab.id) return "internal";
  if (n.kind === "published") return "journal";
  return n.arrival - n.t <= 1 ? "telegram" : "letter";
}

/** Rule 4 / brief §11: news ordered by arrival date, newest first. */
export const newsByArrival = (v: View) =>
  [...v.lab.inbox].sort(
    (a, z) => z.arrival - a.arrival || z.score - a.score || z.id - a.id,
  );

export const URGENT_SCORE = 90;

export const questionsOf = (v: View) => topics(v.science);

export const freeStaff = (v: View) =>
  v.lab.staff.filter((i) => staffAvailable(v.lab, i));

/** First week the project's "opened" report reached the institute. */
export function startedAt(v: View, q: number): number | null {
  const opened = v.lab.inbox
    .filter((n) => n.kind === "opened" && n.q === q && n.source === v.lab.id)
    .map((n) => n.t);
  return opened.length ? Math.max(...opened) : null;
}

export function dataSummary(p: Project) {
  const groups = new Set(p.data.map((r) => r.g));
  return {
    readings: p.data.length,
    groups: groups.size,
    shared: p.data.filter((r) => r.g === "common").length,
  };
}

/** Week (if known) per priority step. Unknown steps are null, never zero. */
export type PriorityStep = { week: number; holders: number[] } | null;
export function priorityChain(v: View, q: number) {
  const earliest = (items: { t: number; a: number }[]): PriorityStep => {
    if (!items.length) return null;
    const week = Math.min(...items.map((x) => x.t));
    const holders = [
      ...new Set(items.filter((x) => x.t === week).map((x) => x.a)),
    ];
    return { week, holders };
  };
  const own = v.lab.projects.find((p) => p.q === q);
  const observation = earliest([
    ...(v.observations ?? []).filter((r) => r.q === q),
    ...(own?.data ?? [])
      .filter((r) => r.g !== "common")
      .map((r) => ({ t: r.t, a: v.lab.id })),
  ]);
  const report = earliest(
    v.lab.inbox
      .filter((n) => n.kind === "notice" && n.q === q)
      .map((n) => ({ t: n.t, a: n.source })),
  );
  const valid = v.papers.filter((p) => p.q === q && p.p >= b.pre);
  const publication = earliest(valid.map((p) => ({ t: p.t, a: p.a })));
  const verification = earliest(
    valid.filter((p) => p.verification).map((p) => ({ t: p.t, a: p.a })),
  );
  return { observation, report, publication, verification };
}

/** Entry cost of a new project: setup (five-field), one week of running. */
/** Review weeks at journal j now: shorter as journals multiply (JRN). */
export const reviewTime = (v: View, j: number) =>
  reviewDuration(journalFor(v.lab,j),reviewWeeks(j, v.edition === 2, yearAt(v.t)));
export const setupCost = (v: View, q: number) =>
  topicSetup(v.science, q, v.edition === 2, yearAt(v.t), v.lab);
export const entryCost = (v: View, q: number) =>
  burn(v.lab) + b.run + setupCost(v, q);

export type Fix =
  | "hire"
  | "funds"
  | "buyDevice"
  | "repairDevice"
  | "freeDevice"
  | "openProject";
export type Issue = {
  kind: "blocker" | "warning";
  reason:
    | "alreadyStarted"
    | "noFreeStaff"
    | "noCash"
    | "noDevice"
    | "deviceIncompatible"
    | "deviceBroken"
    | "deviceBusy"
    | "comparativeNeedsDevice"
    | "noise"
    | "comparativeSlower";
  fix?: Fix;
  device?: number;
};

/** Devices that can run method `m` for question `q` (engine rule). */
export function suitableDevices(v: View, q: number, m: number) {
  const mode = questionsOf(v)[q].mode;
  const field = topicField(v.science, q);
  const own = v.lab.devices
    .map((z, d) => ({ z, d }))
    .filter(({ z }) => fits(z.model, mode, field, m === 1 ? 1 : 0, q)&&readyFor(v.lab,q,z))
    .map(({ d }) => d);
  return mode === 2 && m !== 1 && canShare(v.lab,q) ? [...own, -1] : own;
}

/**
 * Rule 6: explain why a research setup cannot start, with fix actions.
 * `device` is the chosen device (-1 = none needed).
 */
export function researchIssues(
  v: View,
  q: number,
  m: number,
  device: number | null,
): Issue[] {
  const out: Issue[] = [];
  const mode = questionsOf(v)[q].mode;
  // A started topic has nothing else to set up: the other checks would only mislead.
  if (v.lab.projects.some((p) => p.q === q))
    return [{ kind: "blocker", reason: "alreadyStarted", fix: "openProject" }];
  if (!freeStaff(v).length)
    out.push({ kind: "blocker", reason: "noFreeStaff", fix: "hire" });
  if (v.lab.cash < entryCost(v, q))
    out.push({ kind: "blocker", reason: "noCash", fix: "funds" });
  if (mode !== 2 || !canShare(v.lab,q) || (device !== null && device >= 0)) {
    const options = suitableDevices(v, q, m);
    if (!options.length)
      out.push({
        kind: "blocker",
        reason: m === 1 ? "comparativeNeedsDevice" : "noDevice",
        fix: "buyDevice",
      });
    else if (device !== null && device >= 0) {
      const z = v.lab.devices[device];
      if (!options.includes(device))
        out.push({ kind: "blocker", reason: "deviceIncompatible", device });
      else if (z?.broken)
        out.push({
          kind: "blocker",
          reason: "deviceBroken",
          fix: "repairDevice",
          device,
        });
      else if (v.lab.projects.some((p) => active(p) && p.d === device))
        out.push({
          kind: "blocker",
          reason: "deviceBusy",
          fix: "freeDevice",
          device,
        });
      else if (noisy(v.lab, device))
        out.push({ kind: "warning", reason: "noise", device });
    }
    if (m === 1) out.push({ kind: "warning", reason: "comparativeSlower" });
  }
  return out;
}

export function findOpen(acts: Command[], q: number, m: number, d: number) {
  return acts.find(
    (c) => c.type === "open" && c.q === q && c.m === m && c.d === d,
  );
}

export type DecisionOption = {
  id: string;
  command?: Command;
  route?: string;
  cost: number;
  weeklyDelta: number;
  likelihood?: Likelihood;
};
export type Decision = {
  id: string;
  kind: "broken" | "revision" | "lowCash" | "offer" | "contract";
  q?: number;
  device?: number;
  /** Staff slot, for offer and contract decisions. */
  person?: number;
  /** Rival lab behind an offer, or the week a contract or offer ends. */
  lab?: number;
  due?: number;
  week: number;
  options: DecisionOption[];
};

/** Decisions waiting for the player, derived from the projection; jobs the team does itself are left out. */
export function pendingDecisions(v: View, acts: Command[]): Decision[] {
  if (v.over) return [];
  const out: Decision[] = [];
  const has = (c: Partial<Command>) =>
    acts.find((a) =>
      Object.entries(c).every(([k, x]) => a[k as keyof Command] === x),
    );
  const lastNews = (kind: string, q = -1) =>
    v.lab.inbox.reduce<number | undefined>(
      (latest, n) =>
        n.kind === kind && (q < 0 || n.q === q)
          ? Math.max(latest ?? 0, n.arrival)
          : latest,
      undefined,
    ) ?? v.t;
  v.lab.devices.forEach((z, d) => {
    if (!z.broken) return;
    const repair = has({ type: "repair", d });
    if (repair && teamHandles(v.lab, "service", serviceFee(z, v.t))) return;
    const buy = has({ type: "replace", d });
    out.push({
      id: "broken-" + d,
      kind: "broken",
      device: d,
      week: v.timeline?.breakdowns[d] ?? lastNews("broken"),
      options: [
        ...(repair
          ? [{ id: "repair", command: repair, cost: serviceFee(z, v.t), weeklyDelta: 0 }]
          : []),
        ...(buy
          ? [
              {
                id: "buy",
                command: buy,
                cost: deviceCost(z.model, v.lab, yearAt(v.t)),
                weeklyDelta: 0,
              },
            ]
          : []),
        { id: "equipment", route: "/labs", cost: 0, weeklyDelta: 0 },
      ],
    });
  });
  for (const p of v.lab.projects) {
    if (p.status !== "revision") continue;
    const resume = has({ type: "resume", q: p.q });
    const revise = has({ type: "revise", q: p.q });
    const cancel = has({ type: "cancel", q: p.q });
    out.push({
      id: "revision-" + p.q,
      kind: "revision",
      q: p.q,
      week: lastNews(p.rejectedAt !== undefined ? "rejected" : "revision", p.q),
      options: [
        ...(resume
          ? [{ id: "resume", command: resume, cost: 0, weeklyDelta: b.run }]
          : []),
        ...(revise
          ? [{ id: "revise", command: revise, cost: 0, weeklyDelta: 0 }]
          : []),
        { id: "research", route: "/research/" + p.q, cost: 0, weeklyDelta: 0 },
        ...(cancel
          ? [{ id: "abandon", command: cancel, cost: 0, weeklyDelta: 0 }]
          : []),
      ],
    });
  }
  out.push(...staffDecisions(v, has, lastNews));
  const weekly = burn(v.lab);
  if (v.lab.cash < weekly * 4) {
    const grants = acts
      .filter((c) => c.type === "grant")
      .map((c) => ({
        id: "grant-" + c.i,
        command: c,
        cost: 0,
        weeklyDelta: 0,
        likelihood: likelihood(grantChance(v, c.i!)),
      }));
    out.push({
      id: "low",
      kind: "lowCash",
      week: v.timeline?.lowSince ?? lastNews("low"),
      options: [
        ...grants,
        { id: "finance", route: "/finance", cost: 0, weeklyDelta: 0 },
      ],
    });
  }
  return out;
}

/** Operations careers: rival offers and contracts that are about to end. */
function staffDecisions(
  v: View,
  has: (c: Partial<Command>) => Command | undefined,
  lastNews: (kind: string, q?: number) => number,
): Decision[] {
  const s = v.lab.institute;
  if (v.operations !== 1 || !s) return [];
  const out: Decision[] = [];
  const staff = { id: "staff", route: "/staff", cost: 0, weeklyDelta: 0 };
  for (const i of v.lab.staff) {
    if (!i) continue;
    const person = member(s, i);
    const counter = has({ type: "counter", i });
    const release = has({ type: "release", i });
    if (person.offer && !(counter && teamHandles(v.lab, "offers", counterCost(i))))
      out.push({
        id: "offer-" + i,
        kind: "offer",
        person: i,
        lab: person.offer.lab,
        due: person.offer.due,
        week: lastNews("offer"),
        options: [
          ...(counter
            ? [{ id: "counter", command: counter, cost: counterCost(i), weeklyDelta: 0 }]
            : []),
          staff,
          ...(release
            ? [{ id: "release", command: release, cost: 0, weeklyDelta: -(b.salary[i - 1] ?? 0) }]
            : []),
        ],
      });
    const renew = has({ type: "renew", i });
    if (renew && person.contract !== undefined && !teamHandles(v.lab, "contracts", renewalCost(i)))
      out.push({
        id: "contract-" + i,
        kind: "contract",
        person: i,
        due: person.contract,
        week: lastNews("contract"),
        options: [
          { id: "renew", command: renew, cost: renewalCost(i), weeklyDelta: 0 },
          staff,
        ],
      });
  }
  return out;
}

export type DeviceState = "ready" | "inUse" | "broken";
export function deviceState(v: View, d: number): DeviceState {
  if (v.lab.devices[d].broken) return "broken";
  return v.lab.projects.some((p) => active(p) && p.d === d) ? "inUse" : "ready";
}

/** Rule 3: rivals expose public information only. */
export function rivals(v: View) {
  return demo.labs
    .map((name, id) => ({ name, id }))
    .filter((r) => r.id !== v.lab.id)
    .map((r) => {
      const papers = v.papers.filter((p) => p.a === r.id);
      const notices = v.lab.inbox.filter(
        (n) => n.source === r.id && n.kind === "notice",
      );
      // Topics this rival has publicly worked on that the institute is still researching.
      const mine = new Set(
        v.lab.projects.filter((p) => p.status !== "published").map((p) => p.q),
      );
      const overlap = [
        ...new Set([...papers.map((p) => p.q), ...notices.map((n) => n.q)]),
      ].filter((q) => mine.has(q));
      return {
        ...r,
        papers,
        notices,
        overlap,
        verifications: papers.filter((p) => p.verification).length,
        lastSeen: Math.max(
          -1,
          ...papers.map((p) => p.t),
          ...notices.map((n) => n.t),
        ),
      };
    });
}

/** Citations a paper has received, from papers the institute can see. */
export const citations = (v: View, a: number, q: number) =>
  v.papers.filter((other) => other.refs.includes(a + "/" + q)).length;

export const ownPapers = (v: View) => v.papers.filter((p) => p.a === v.lab.id);

export const runningProjects = (v: View) =>
  v.lab.projects.filter((p) => p.status !== "published");

export function marketModels(v: View) {
  const own = v.departments?.map((d) => disciplines[d]);
  const models = marketInventory(v.lab, yearAt(v.t), !!v.science).filter(
    (i) => !deviceField(i) || !own || deviceAreas(i).some(d => own.includes(d)),
  );
  return models.sort((a, c) =>
    Number(!!deviceField(c)) - Number(!!deviceField(a)) ||
    (v.edition === 2 ? deviceYear(a) - deviceYear(c) : 0) ||
    deviceSigma(v.lab, c) - deviceSigma(v.lab, a),
  );
}

/** Service is immediate. Show calibration marks for the week of a completed calibration. */
export function spriteStates(v:View){
 return v.lab.devices.map((z,i)=>{
  if(z.broken)return "ariza";
  if(z.epoch>0&&z.serviced===v.t&&z.condition===100)return "kalibrasyon";
  return deviceState(v,i)==="inUse"?"calisiyor":"bosta";
 });
}
