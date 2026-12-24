import {
  requirement,
  readyFor,
  canShare,
  prepIndex,
  marketFields,
  retrofitPrice,
  retrofitYears,
  precisionFactor,
  ageFactor,
  currentFor,
  isDesk,
  isPreparation,
} from "./technology";
export * from "./technology";
import { wingActions, wingWeeks, wingCost } from "./wings";
export * from "./wings";
import { facilityFields, researchFacility } from "../content/routes";
import {enableHistory,historyAction,historyValid,historyWeek,journalPolicy,journalFor,reviewDuration} from "./historical";
export * from "./historical";
import {correspondenceValid, correspondenceAction} from "./correspondence";
export * from "./correspondence";
import {groupValid, groupAction, syncDepartedLeads, revokeUnappliedPermissions, GROUP_COORDINATION_OVERHEAD} from "./groups";
export * from "./groups";
import {
  createBudgetContext,
  createInstitutionState,
  evaluateCampusProposal,
  evaluateEquipmentProposal,
  evaluateGroupExecution,
  evaluateStaffingProposal,
  institutionalScale,
  institutionAction,
  institutionValid,
  onStaffDeparted,
  syncInstitutionWeek,
} from "./institution";
export * from "./institution";
export * from "./careerMap";
import {
  deficits,
  evaluateIdentity,
  maintenanceConfig,
  maintenanceStats,
  recordEffort,
  scienceCommandAction,
  scienceCommandValid,
  scienceState,
  validPlan,
  type SciencePlan,
} from "./sciencePlan";
export * from "./sciencePlan";
import {startLife, lifeWeek, lifeAction, invitationTerms, installment} from "./life";
import type {Start} from "../contracts";
import {featureAction, featureValid, featureWeek, holdCreditors, isFeatureCommand, paceFactor, renewed, rescuePayment, setLegacy, type FeatureHooks} from "./features";
export * from "./features";
export {scenarios, visits, race, openQuestionRace, invitationTerms, installment} from "./life";
import { floorCommand, floorRate, staffAvailable, tidyFloor } from "./floor";
export * from "./floor";
import { paidWorkOffer } from "./paidWork";
export { paidWorkOffer } from "./paidWork";
import { annualCost, lessonFactor, learn, discovery, projectValue } from "./management";
export * from "./management";
import { IDLE_DEVICE } from "./edition";
import { councilActions,councilCommand,prices as councilPrices,labWeek,quote,serviceFee,councilRate,traceFactor } from "./council";
export * from "./council";
import { programActions, applyProgram, programAction, settleCall, outreachBonus } from "./programs";
export * from "./programs";
import { equipment } from "../content/equipment";
import { foundingModels } from "../content/instruments";
import {
  fieldOf,
  academicActions,
  academicCommand,
  academicWeek,
  credit,
  grid,
  institute,
  instituteVersion,
  journalPoints,
  jury,
  member,
  precision,
  teamFactor,
  upkeep,
  maintenance,
} from "./academy";
export * from "./academy";
import { equipmentReserve, growthHire, growthPurchase, growthSale } from "./growth";
import { deviceGroup, canSell, removeDevice, resaleValue } from "./resale";
import { usedOffers, usedKey, usedPeriod } from "./used";
export * from "./used";
import { profileFor, recordFieldWeek, researchFields, developmentActions, specialties, appoint, signingCost, enroll, workWeek, scientistById } from "./development";
export * from "./development";
import { researchScale } from "./strategy";
import {
  isOps, OPS,
  operationActions,
  operationCommand,
  signContract,
  service,
  staffWeek,
  unshelved,
  vigor,
  wear,
  wearBreakFactor,
  wearNoiseFactor,
  encourage,
} from "./operations";
export * from "./operations";
import { difficultyFactor, setDifficulty, scaledAcceptance } from "./difficulty";
export * from "./difficulty";
export * from "./growth";
export * from "./resale";
export * from "./strategy";
import { jointField, topicCode } from "./affinity";
export * from "./affinity";
import { policy, paperPay, reviewRisk } from "./economy";
export * from "./economy";
import {
  workRate, instrumentRate,
  scatter,
  reviewCriteria,
  staffPower,
  timeline,
  rememberPlan,
} from "./planning";
export { scatter, staffPower, reviewCriteria, plannedWeeks, planRate, teamOutput } from "./planning";
import {
  CAREER_LOG_LIMIT,
  lastWeek,
  endWeek,
  endYear,
  yearEnd,
  yearAt,
  acceptance,
  researchRate,
  unexpected,
  careerDecision, projectLead,
  runwayWeeks, PAYROLL_RUNWAY_WEEKS,
  opportunities,
  unlockYear,
  parentOf,
  isDated,
  annualSupport,
  tightFunding,
} from "./career";
export * from "./career";
import {
  originalCount,
  careerKey,
  b,
  demo,
  topics,
  pilot,
  scienceKey,
  digest,
  editionKey,
  legacyEditionKeys,
  fields,
  disciplines,
} from "../content";
import {
  breakRate,
  deviceCost,
  deviceKind,
  marketInventory,
  fits,
  fitsTopic,
  deviceSigma,
  economy,
  grantAmount, incomeFactor, idleSurcharge,
  operatingCost,
  standing,
} from "./edition";
export * from "./edition";
export * from "./society";
import { biasFactor, literatureLag, reviewWeeks, topicSetup } from "./society";
import type {
  World,
  Lab,
  Project,
  Command,
  Paper,
  Identity,
} from "../contracts";
import { random, normal, evidence, threshold, score, version } from "./math";
export * from "./math";
export const active = (p: Project) => p.status === "active";
/** Research field of a topic, as device field tags name it ("" outside science). */
export const topicField = (science: boolean | undefined, q: number) =>
  science ? pilot[q].key.slice(0, 3) : "";
export function createWorld(
  seed = "1900",
  human = 1,
  science = false,
  campaign = false,
  departments?: number[],
): World {
  if (
    departments !== undefined &&
    (!science ||
      !campaign ||
      human !== 1 ||
      !Array.isArray(departments) ||
      departments.length < 1 ||
      departments.length > 5 ||
      new Set(departments).size !== departments.length ||
      departments.some((i) => !Number.isInteger(i) || i < 0 || i >= 5))
  )
    throw Error("Invalid disciplines");
  const founding = departments?.length === 1 ? departments[0] : undefined;
  const world: World = {
    ...(departments
      ? { departments: [...departments].sort((a, b) => a - b) }
      : {}),
    academy: true,
    ...(science && campaign
      ? { edition: 2 as const, protocols: true as const, operations: 1 as const }
      : {}),
    ...(science && campaign ? { campaign: true as const } : {}),
    ...(science ? { science: true as const } : {}),
    seed,
    human,
    t: 0,
    seq: 0,
    papers: [],
    log: [],
    labs: demo.labs.map((_, id): Lab => {
      const field = founding === undefined ? undefined :
        (founding + Math.max(0, id - 1)) % fields.length;
      const models = field === undefined ? b.start : foundingModels(fields[field], b.start);
      return {
        id,
        institute: institute(field),
        ...(science && campaign && !id ? { institution: createInstitutionState(field) } : {}),
        ...(science && campaign ? {
          technology:true as const,
          standing: economy.launchStanding,
          fields: field !== undefined ? 1 : !id && departments ? departments.length : fields.length,
          management: { starter: models.length, year: 1900 },
        } : {}),
        cash: b.cash,
        rep: 0,
        staff: [0],
        ...(field !== undefined ? { openFields: [field] } : {}),
        devices: models.map((model, i) => ({
          model,
          x: 1 + i * 2,
          y: 1 + i,
          epoch: 0,
          broken: false,
        })),
        projects: [],
        grants: [0, 0],
        dead: false,
        ledger: [[0, "opening", b.cash]],
        inbox: [
          {
            id: 0,
            t: 0,
            arrival: 0,
            source: id,
            kind: "welcome",
            q: -1,
            score: 80,
          },
        ],
        sub: true,
      };
    }),
  };
  return world;
}
export function setScenario(w:World, start:Start) {
  startLife(w,start,slot=>registerHire(w,w.labs[0],slot));
}
export const burn = (l: Lab) =>
  operatingCost(l) +
  upkeep(l) +
  (l.institution
    ? Math.max(0, (l.groups?.list ?? []).filter((g) => g.active).length - 1) *
      GROUP_COORDINATION_OVERHEAD
    : 0) +
  l.staff.slice(1).reduce((s, i) => s + b.salary[i - 1], 0) +
  l.projects.filter(active).length * b.run;
// A conservative budget, assuming today's commitments continue and no new
// awards arrive. Never consult grant draws, rival activity or future papers.
export function budgetPreview(v: View, weeks = 12) {
  const weekly = burn(v.lab);
  let cash = v.lab.cash;
  const end = Math.min(v.t + weeks, endWeek(v));
  const rows = [];
  for (let t = v.t + 1; t <= end; t++) {
    let support = 0,
      levy = 0;
    if (v.campaign && yearAt(t) !== yearAt(t - 1)) {
      // Edition 2 reassesses standing at the turn of the year, as advance() does.
      const lab =
        v.lab.standing === undefined
          ? v.lab
          : {
              ...v.lab,
              standing: standing(v.lab.id, v.papers, t, v.lab.fields),
            };
      support = annualSupport(lab, t) + outreachBonus(lab);
      levy = reserveLevy(cash + support, lab, yearAt(t));
    } else if (!v.campaign && t % 52 === 0)
      support = b.stipend * Math.min(v.lab.rep, b.repCap);
    const campus = v.lab.institute;
    const adjustment = v.lab.management && yearAt(t) !== v.lab.management.year
      ? operatingCost({ ...v.lab, management: { ...v.lab.management, year: yearAt(t) } }) - operatingCost(v.lab)
      : 0;
    cash +=
      support -
      levy -
      weekly - adjustment - installment(v.lab,t) - rescuePayment(v.lab,t) -
      (v.lab.life?.start==="investor"&&t===52&&v.papers.filter(p=>p.a===0).length<2?Math.floor(v.lab.ledger[0][2]/4):0) -
      (campus.construction && campus.construction <= t
        ? maintenance[campus.level + 1] - upkeep(v.lab)
        : 0) +
      (t === v.t + 1 ? v.lab.paidWork?.payment ?? 0 : 0);
    rows.push({ t, support, levy, cash });
    if (cash < 0) break;
  }
  return rows;
}
export const reserveLevy = (cash: number, l: Lab, year: number) =>
  Math.max(0, Math.floor((cash - Math.round(300000 * incomeFactor(l, year))) / 5));
// Stable IDs cover both the original catalogue and historical equipment.
// Detectors alone (e.g. Geiger counters) do not emit radiation.
const emissions = {
  magnetic: [1, 15, 22, 49, 64, 194603, 196101, 197603, 197608, 199104],
  radiation: [12, 14, 24, 46, 180011, 190007, 190008, 193001, 194609, 196111, 200101, 202112],
  vibration: [9, 37, 70, 190009, 191502, 194602, 196103],
  heat: [19, 54, 56, 58, 59, 193012, 194607, 196104, 197601, 199109, 199112, 200109, 201106, 202107],
};
export type Emission = keyof typeof emissions;
const sources = new Map<number, Emission>();
for (const kind of Object.keys(emissions) as Emission[])
  for (const model of emissions[kind]) sources.set(model, kind);

export const emission = (model: number) => sources.get(model);

function adjacentSource(z: Lab["devices"][number], x: number, y: number) {
  if (!z.broken && Math.abs(z.x - x) + Math.abs(z.y - y) === 1)
    return emission(z.model);
}

export function effectsAt(l: Lab, x: number, y: number, ignore = -1) {
  const effects = new Set<Emission>();
  l.devices.forEach((z, i) => {
    if (i === ignore) return;
    const kind = adjacentSource(z, x, y);
    if (kind) effects.add(kind);
  });
  return effects;
}

export function noisy(l: Lab, d: number, legacy = false) {
  const z = l.devices[d];
  return l.devices.some(k => {
    if (legacy && k.model !== 1) return false;
    const kind = adjacentSource(k, z.x, z.y);
    return kind === "magnetic" ? deviceKind(z.model) === 0 : !!kind;
  });
}
export const known = (papers: Paper[], q: number) =>
  q === -1 || papers.some((p) => p.q === q && p.p >= b.pre);
/** Papers a lab can read at week `t`: its own, open ones, and others once the news has travelled. */
function readablePapers(w: World, a: number): Paper[] {
  const since = w.t - literatureLag(w.edition === 2, yearAt(w.t));
  // Papers are stored in order of publication: only the newest few can still be under way.
  let settled = w.papers.length;
  while (settled > 0 && w.papers[settled - 1].t > since) settled--;
  const out = w.papers.slice(0, settled);
  for (let i = settled; i < w.papers.length; i++) {
    const p = w.papers[i];
    if (p.a === a || p.openAccess) out.push(p);
  }
  return out;
}
export function projectView(w: World, a: number, deciding = false, adminOnly = false) {
  const departments = a === 0 ? researchFields(w.labs[a], w.departments)
    : w.labs[a].openFields;
  const l = w.labs[a],
    inbox = deciding ? [] : l.inbox.filter((e) => e.arrival <= w.t);
  const papers = readablePapers(w, a);
  const visible = !inbox.length ? undefined : new Set(papers.map(p=>p.a+"/"+p.q));
  return {
    t: w.t,
    lab: { ...l, inbox: inbox.filter(n=>n.kind!=="published" || visible?.has(n.source+"/"+n.q)) },
    timeline: w.timeline?.[a],
    // A paper discloses the date of its first original observation only upon arrival.
    observations:
      deciding || a >= w.human
        ? []
        : papers.flatMap((r) => {
            const t = w.labs[r.a].projects
              .find((p) => p.q === r.q && p.status === "published")
              ?.data.find((d) => d.g !== "common")?.t;
            return t === undefined ? [] : [{ a: r.a, q: r.q, t }];
          }),
    papers,
    identity: w.identity,
    over:
      w.labs.slice(0, w.human).some((h) => h.dead) ||
      l.dead ||
      w.t >= endWeek(w),
    departments,
    campaign: w.campaign,
    future: w.future,
    edition: w.edition,
    protocols: w.protocols,
    science: w.science,
    operations: w.operations,
    difficulty: w.difficulty,
    /** Retention features are active for this career. */
    renewed: a === 0 && renewed(w),
    // Second-hand dealer offers: player careers with operations rules only.
    usedOffers:
      !deciding && !adminOnly && a < w.human && w.campaign && w.edition === 2 && isOps(w)
        ? usedOffers(w.seed, l, w.t, !!w.science, departments)
        : [],
    available: adminOnly ? [] : w.campaign
      ? unshelved(
          l,
          w.t,
          opportunities(
            w.t, papers, w.edition === 2,
            // Only labs with an expansion specialist use the expanded timeline.
            departments?.some(d => d >= fields.length) ?? false,
            l.earlierTopics,
          ).concat((l.council?.bridges??[]).filter(q=>parentOf(q,true)>=0 && yearAt(w.t)<unlockYear(q,true)+2 && !papers.some(p=>p.q===parentOf(q,true)&&p.p>=b.pre))).filter(q => !departments || departments.includes(fieldOf(q, true))),
        )
      : topics(w.science)
          .slice(0, w.science ? originalCount : undefined)
          .map((q, i) => (known(papers, q.requires) ? i : -1))
          .filter((i) => i >= 0),
  };
}
export type View = ReturnType<typeof projectView>;
/** Commands that never look at the open topics. */
const TOPICLESS = new Set([
  "grant", "submit", "resume", "revise", "repair", "counter", "renew", "hire", "dismiss", "visit",
]);
/** What checking one command needs. A full view costs as much as a week of play. */
function viewFor(w: World, a: number, c?: Command): View {
  if (c?.type === "appeal" || c?.type === "buyUsed") return projectView(w, a);
  return projectView(w, a, true, TOPICLESS.has(c?.type as string));
}
/** Submission conditions shared by the command list and the player's guidance. */
export function submissionBlocks(l: Lab, p: Project) {
  return {
    facilityDue: p.reservedUntil || undefined,
    call: l.call?.q === p.q ? l.call : undefined,
    readingsNeeded: Math.max(0, (p.rejectedAt ?? 0) + 1 - p.data.length),
  };
}

export function resumeBlocks(l: Lab, p: Project) {
  const used = l.projects.filter(active);
  return {
    noStaff: !l.staff.some((i) => staffAvailable(l, i)),
    broken: p.d >= 0 && !!l.devices[p.d]?.broken,
    occupiedBy: p.d >= 0 ? used.find((x) => x.d === p.d)?.q : requirement(l,p.q)?.access==="shared"?used.find(x=>x.d===-1&&researchFacility(x.q)===researchFacility(p.q))?.q:undefined,
    cashNeeded: Math.max(0, burn(l) + b.run - l.cash),
  };
}

/** Commands that legalActions() lists itself; the helpers it calls list all others. */
const OWN_TYPES = new Set([
  "grant", "hire", "buy", "prototype", "orderDevice", "buyUsed", "dismiss", "sell", "repair", "replace",
  "calibrate", "retrofit", "open", "retool", "cancel", "assign", "remove", "shared", "submit", "revise", "resume",
]);
const MARKET_TYPES = new Set(["buy", "prototype", "orderDevice"]);
const PROJECT_TYPES = new Set(["cancel", "assign", "remove", "shared", "submit", "revise", "resume"]);
/** `only` lists the commands of one type and skips work that cannot produce it. */
export function legalActions(v: View, shopping = true, purchasesOnly = false, delegated = false, only?: string) {
  const { lab: l, t, available } = v;
  const questions = topics(v.science);
  const baseBurn=burn(l);
  const fieldCosts=new Map<number,number>();
  const entryCost = (q: number) =>
    baseBurn + b.run + topicSetup(v.science, q, isDated(l), yearAt(t), l);
  const out: Command[] = [];
  if (v.over) return out;
  const guarded = delegated && !!l.management;
  const weekly = guarded ? baseBurn : 0;
  const baseline=guarded?operatingCost(l):0;
  let staffCost: number | undefined, deviceCarry: number | undefined;
  const add = (type: string, args: Partial<Command> = {}, price = 0) => {
    if (only !== undefined && type !== only) return;
    if (price > l.cash || !Number.isFinite(price)) return;
    if (guarded && price > 0) {
      // Open/resume already include one week of operating expenses in price.
      const running = type === "open" || type === "resume";
      const extra = running ? b.run :
        type === "hire" || type === "recruit" ? b.salary[args.i! - 1] + (staffCost ??= idleSurcharge(l, "staff")) :
        type === "buy" || type === "buyUsed" ? (deviceCarry ??= idleSurcharge(l, "device")) : 0;
      let newField=0;
      if(type==="open"){
        const f=fieldOf(args.q!,true);
        if(!fieldCosts.has(f))fieldCosts.set(f,operatingCost(l,args.q)-baseline);
        newField=fieldCosts.get(f)!;
      }
      if (l.cash - price < (running ? 11 : 12) * (weekly + extra) + 12 * newField) return;
    }
    out.push({ type, ...args });
  };
  add("week");
  add("subscribe");
  const wants = (types: ReadonlySet<string>) => only === undefined || types.has(only);
  const helpers = only === undefined || !OWN_TYPES.has(only);
  if (helpers && shopping && v.edition === 2 && l.id === 0) {
    wingActions(l,t,endWeek(v),add);
    programActions(l,t,add);
    if (only === undefined || Object.hasOwn(councilPrices, only)) councilActions(v,add,only);
    const topicsToWatch=new Set([...available,...v.papers.map(p=>p.q),...l.projects.map(p=>p.q),...Object.keys(l.watching??{}).map(Number)]);
    for(const q of topicsToWatch) {
      if(!l.watching?.[q]) add("follow",{q});
      else {
        add("unfollow",{q});
        if(v.papers.some(p=>p.q===q && !l.watching![q].includes(p.a+"/"+q))) add("readTopic",{q});
      }
    }
  } else if (helpers && delegated && !!l.institution && v.edition === 2 && l.id === 0) {
    wingActions(l, t, endWeek(v), add);
  }
  if (helpers) academicActions(l, t, endWeek(v), add);
  if (v.science && helpers)
    developmentActions(l, yearAt(t), t, v.departments, add);
  b.grant.forEach((_, i) => {
    if (l.grants[i] <= t && (!i || l.rep >= 2)) add("grant", { i });
  });
  b.salary.forEach((s, i) => {
    if (!l.staff.includes(i + 1)) add("hire", { i: i + 1 }, s * b.hireWeeks);
  });
  if (wants(MARKET_TYPES) && (shopping || purchasesOnly) && l.devices.length + Number(!!l.council?.orders) < grid(l) ** 2)
    marketInventory(l, yearAt(t), !!v.science).forEach((i) => {
      const report = equipment[i];
      const areas = (l.technology ? marketFields(i, yearAt(t)) : facilityFields(i)) ?? report?.areas;
      if (areas && v.departments && !v.departments.some(d => areas.includes(disciplines[d]))) return;
      const c = deviceCost(i, l, yearAt(t));
      if(shopping && v.edition===2&&l.id===0&&!l.council?.orders)
        for(const d of [0,1,2])add("orderDevice",{i,d},quote(l,t,i,d).price);
      add("buy", { i }, c);
      if (shopping) add("prototype", { i }, Math.floor(c * b.prototypeCost));
    });
  if (shopping && l.devices.length + Number(!!l.council?.orders) < grid(l) ** 2)
    for (const o of v.usedOffers) add("buyUsed", { i: o.k }, o.price);
  const used = l.projects.filter(active);
  const free = l.staff.filter((i) => staffAvailable(l, i));
  if (v.campaign && l.id === 0 && shopping && !delegated)
    for (const i of free)
      if (paidWorkOffer(l, t, i)) add("paidWork", { i });
  for (const i of free)
    if (
      i &&
      !l.institute.events.some(
        (e) => !e.outcome && e.person === member(l.institute, i).id,
      )
    )
      add("dismiss", { i });
  const started = new Set(l.projects.map((p) => p.q));
  const fresh = available.filter((q) => !started.has(q));
  if (shopping && v.edition === 2)
    l.devices.forEach((_, d) => {
      if (canSell(l, d)) add("sell", { d });
    });
  if (only === undefined || (OWN_TYPES.has(only) && !PROJECT_TYPES.has(only))) l.devices.forEach((z, d) => {
    if (z.broken) {
      add("repair", { d }, serviceFee(z,t));
      add("replace", { d }, deviceCost(z.model, l, yearAt(t)));
    } else add("calibrate", { d }, serviceFee(z,t));
    if(l.technology&&!z.broken&&retrofitYears(z,yearAt(t))>=10&&!used.some(p=>p.d===d))
      add("retrofit",{d},retrofitPrice(l,z,yearAt(t)));
    if (z.broken || !free.length || used.some((p) => p.d === d)) return;
    for (const q of fresh) {
      for (const m of [0, 1] as const)
        if ((v.science ? fitsTopic(z.model, q, m) : fits(z.model, questions[q].mode, "", m, q)) && readyFor(l,q,z)) {
          add("open", { q, d, m }, entryCost(q));
          if (!m && v.protocols && l.id === 0)
            for (const method of [2, 3])
              add("open", { q, d, m: method }, entryCost(q));
        }
    }
  });
  if (free.length && (only === undefined || only === "open"))
    for (const q of fresh)
      if (questions[q].mode === 2 && canShare(l,q))
        for (const m of v.protocols && l.id === 0 ? [0, 2, 3] : [0])
          add("open", { q, d: -1, m }, entryCost(q));
  if (v.operations === 1 && (helpers || only === "retool")) {
    if (helpers) operationActions(l, t, available, add);
    // Move a running project to another free device or method.
    for (const p of l.projects.filter(active)) {
      if (p.d < 0) continue;
      const mode = questions[p.q].mode,
        field = topicField(v.science, p.q);
      const methods = v.protocols ? [0, 1, 2, 3] : [0, 1];
      l.devices.forEach((z, d) => {
        if (z.broken || (d !== p.d && used.some((x) => x.d === d))) return;
        for (const m of methods)
          if ((d !== p.d || m !== p.m) && currentFor(l,p.q,z) && fits(z.model, mode, field, m === 1 ? 1 : 0, p.q))
            add("retool", { q: p.q, d, m });
      });
    }
  }
  const { teamLimit } = researchScale(l);
  if (wants(PROJECT_TYPES)) for (const p of l.projects) {
    const q = p.q;
    if (active(p)) {
      add("cancel", { q });
      if (p.team.length < teamLimit)
        for (const i of free) add("assign", { q, i });
      if (p.team.length > 1) for (const i of p.team) add("remove", { q, i });
      add("shared", { q }, b.shared);
      const { facilityDue, call, readingsNeeded } = submissionBlocks(l, p);
      if (facilityDue === undefined && !call && !readingsNeeded)
        demo.journals.forEach((_, i) => add("submit", { q, i }));
    } else if (p.status === "revision" || p.status === "paused") {
      if (
        p.status === "revision" && p.rejectedAt === undefined &&
        !(
          v.campaign &&
          reviewCriteria(v.science, p, p.j).requiresRevision
        )
      )
        add("revise", { q });
      const { noStaff, broken, occupiedBy, cashNeeded } = resumeBlocks(l, p);
      if (!noStaff && !broken && occupiedBy === undefined && !cashNeeded)
        add("resume", { q }, burn(l) + b.run);
      add("cancel", { q });
    }
  }
  return out;
}
const NAME_MAX = 40;
/** A player-given name: trimmed, printable, 1 to NAME_MAX characters. */
export function cleanName(x: unknown) {
  if (typeof x !== "string") return undefined;
  // eslint-disable-next-line no-control-regex
  const s = x.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return s.length >= 1 && s.length <= NAME_MAX ? s : undefined;
}
/** Validates the names a player chose; throws on anything malformed. */
export function identity(x: unknown): Identity {
  const o = (x ?? {}) as Record<string, unknown>;
  const lab = cleanName(o.lab),
    founder = cleanName(o.founder);
  if (!lab || !founder || Object.keys(o).length !== 2) throw Error("Identity");
  return { lab, founder };
}
/** Short durations remain available in every campaign. */
export const MAX_DELEGATION_WEEKS = 10;
export const LONG_DELEGATIONS = [52, 104, 260, 520] as const;
export const INVESTMENT_INTERVAL = 52;
/** In the last week of 2026 a living career may go on, once, to the end of 2100. */
export const canGoOn = (v: View): boolean =>
  !!v.campaign && !v.future && v.edition === 2 && v.lab.id === 0 && !v.lab.dead && v.t >= lastWeek;
export function validateCommand(v: View, c: Command):boolean {
  if (!c || typeof c !== "object" || Array.isArray(c)) return false;
  if (c.type === "future") return Object.keys(c).length === 1 && canGoOn(v);
  if (v.over) return false;
  if (c.type === "history") return historyValid(v.lab,v.t,c);
  if (c.type === "correspond") return correspondenceValid(v, c);
  if (c.type === "group") return groupValid(v, c);
  if (c.type === "institution") return institutionValid(v, c);
  if (c.type === "science") return scienceCommandValid(v.lab, v.campaign, c);
  if (isFeatureCommand(c.type)) return featureValid(v, c);
  if (c.type === "raceAgainst" || c.type === "visit") {
    if (!v.lab.life || Object.keys(c).length !== 2 || !Number.isInteger(c.i)) return false;
    if(c.type === "raceAgainst") return c.i! > 0 && c.i! < demo.labs.length && v.t%52 < 4;
    const terms=invitationTerms(v.lab);
    return !!terms && (c.i===0 || (c.i===1 && v.lab.cash+terms.pay>=0));
  }
  if (c.type === "discardDraft")
    return (
      Object.keys(c).length === 2 &&
      Number.isInteger(c.q) &&
      !!v.lab.drafts?.[c.q!]
    );
  if (c.type === "draft") {
    const { q, m, d } = c;
    if (
      Object.keys(c).length !== 4 ||
      !Number.isInteger(q) ||
      !v.available.includes(q!) ||
      v.lab.projects.some((p) => p.q === q) ||
      !Number.isInteger(d) ||
      (m !== 0 &&
        m !== 1 &&
        !(v.protocols && v.lab.id === 0 && (m === 2 || m === 3)))
    )
      return false;
    const mode = topics(v.science)[q!].mode;
    const compatible = (model: number) =>
      fits(model, mode, topicField(v.science, q!), m === 1 ? 1 : 0, q);
    // A draft can record a missing instrument. Opening still requires a valid setup.
    if (mode === 2 && (d === -1 || m === 1)) return d === -1 && m !== 1 && (canShare(v.lab,q!) || !v.lab.devices.some(z=>compatible(z.model)&&readyFor(v.lab,q!,z)));
    if (d === -1) return !v.lab.devices.some((z) => compatible(z.model)&&readyFor(v.lab,q!,z));
    const device = v.lab.devices[d!];
    return !!device && compatible(device.model) && readyFor(v.lab,q!,device);
  }
  if (c.type === "delegate") {
    // An optional week count n caps the delegation; it is not counted below.
    if ("invest" in c && c.invest !== 1 && c.invest !== 2) return false;
    if ("plan" in c && !validPlan(c.plan)) return false;
    const keys = Object.keys(c).length - Number("n" in c) - Number("invest" in c) - Number("plan" in c);
    if (
      "n" in c &&
      !(Number.isInteger(c.n) && c.n! >= 1 && (c.n! <= LONG_DELEGATIONS.at(-1)!))
    )
      return false;
    return (
      !!v.campaign &&
      v.lab.id === 0 &&
      (keys === 3 ||
        ((keys === 4 || (keys === 5 && c.y === 1)) &&
          Number.isInteger(c.x) &&
          c.x! >= 0 &&
          c.x! <= 2)) &&
      Number.isInteger(c.i) &&
      c.i! >= 1900 &&
      c.i! <= endYear(v) &&
      yearEnd(c.i!) > v.t &&
      Number.isInteger(c.m) &&
      c.m! >= 0 &&
      c.m! <= disciplines.length &&
      (c.m! <= fields.length || !!v.departments) &&
      (!c.m || !v.departments || v.departments.includes(c.m - 1))
    );
  }
  if(c.type==="walk" || c.type==="desk") return floorCommand(v.lab,c);
  if(c.type==="open" && c.i!==undefined){
    const {i,...base}=c;
    return v.lab.staff.includes(i) && staffAvailable(v.lab, i) && validateCommand(v,base);
  }
  if (c.type === "move")
    return (
      Object.keys(c).length === 4 &&
      Number.isInteger(c.d) &&
      !!v.lab.devices[c.d!] &&
      [c.x, c.y].every(
        (k) => Number.isInteger(k) && k! >= 0 && k! < grid(v.lab),
      ) &&
      !v.lab.devices.some((z) => z.x === c.x && z.y === c.y)
    );
  return legalActions(v, true, false, false, c.type).some(
    (k) =>
      Object.keys(k).length === Object.keys(c).length &&
      Object.entries(k).every(([key, x]) => c[key as keyof Command] === x),
  );
}
export function decideAI(v: View, draw: number): Command {
  const l = v.lab;
  if (v.campaign)
    return careerDecision(
      l,
      v.t,
      legalActions(v),
      v.papers,
      draw,
      0,
      1,
      v.protocols,
    );
  const options = legalActions(v).filter((c) => {
    const p = l.projects.find((p) => p.q === c.q);
    switch (c.type) {
      case "grant":
      case "repair":
      case "revise":
      case "week":
        return true;
      case "open":
        return !l.projects.some(active);
      case "submit":
        return (
          p!.data.length >= 4 &&
          c.i === Math.min(2, Math.floor(p!.data.length / 5))
        );
      case "calibrate":
        return !!l.projects.find(
          (p) =>
            active(p) &&
            p.d === c.d &&
            p.data.length === 2 &&
            evidence(p.data).groups === 1 &&
            p.data[0].g === deviceGroup(l, p.d),
        );
      case "shared":
        return p!.data.length === 3 && l.cash > 40000;
      default:
        return false;
    }
  });
  const weights = options.map((c) => {
    const [value, income, skill, rep, risk, time] = (
      {
        grant: [0.5, 1, 0.9, 0.6, 0.1, 0.1],
        repair: [1, 0.5, 1, 0.4, 0, 0.2],
        revise: [1, 0.8, 0.8, 1, 0, 0.2],
        week: [0.2, 0.1, 0.2, 0.1, 0, 1],
        open: [
          v.papers.some((p) => p.q === c.q)
            ? 0.4
            : v.science && c.q !== undefined
              ? pilot[c.q].interest
              : 1,
          0.6,
          c.q! % 4 === l.id ? 1 : 0.65,
          0.8,
          0.3,
          0.6,
        ],
        submit: [0.9, 0.8, 0.8, 0.9, 0.3, 0.4],
        shared: [0.9, 0, 0.8, 0.6, 0.4, 0.1],
        calibrate: [0.8, 0.2, 0.8, 0.5, 0.1, 0.2],
      } as Record<string, number[]>
    )[c.type];
    return Math.exp(
      (0.3 * value +
        0.2 * income +
        0.2 * skill +
        0.15 * rep -
        0.1 * risk -
        0.05 * time) /
        b.temperature,
    );
  });
  let r = draw * weights.reduce((a, b) => a + b, 0);
  return options.find((_, i) => (r -= weights[i]) < 0) ?? { type: "week" };
}

function book(w: World, l: Lab, k: string, n: number) {
  l.cash += n;
  l.ledger.push([w.t, k, n]);
}
function news(
  w: World,
  l: Lab,
  kind: string,
  q = -1,
  priority = 60,
  broadcast = false,
) {
  const id = ++w.seq;
  for (const dest of w.labs) {
    const own = dest === l;
    if (!own && (!broadcast || (!dest.sub && kind !== "published"))) continue;
    dest.inbox.push({
      id,
      t: w.t,
      arrival: w.t + (own ? 0 : kind === "published" ? 2 : 1),
      source: l.id,
      kind,
      q,
      score: own
        ? priority
        : score(
            90,
            dest.projects.some((p) => p.q === q) ? 100 : 30,
            60,
            30,
            90,
          ),
    });
  }
}
export function truth(seed: string, q: number, science = false) {
  return (
    random(seed, "model", q) >=
    1 - (science ? pilot[q].probability : b.probability[q])
  );
}
/** Reading scatter of analysis without an instrument. */
export const DEVICELESS_SIGMA = 0.62;
export function ownReadingGroup(l: Lab, p: Project) {
  return p.d === -1
    ? "data/" + l.id + "/" + p.q + "/" + Math.floor(p.data.length / 3)
    : deviceGroup(l, p.d);
}

function measure(w: World, l: Lab, p: Project, shared = false, center = false, repeatGroup?: string) {
  const z = l.devices[p.d],
    n = p.data.length;
  const g = repeatGroup ?? (center ? "center/"+l.id+"/"+p.q+"/"+w.t : shared
    ? "common"
    : ownReadingGroup(l, p));
  const s = center ? 0.42 : shared
    ? 0.42
    : p.d === -1
      ? DEVICELESS_SIGMA
      : deviceSigma(l, z.model) * precisionFactor(z) * traceFactor(z) *
        (noisy(l, p.d, w.log.length < (w.environmentStart ?? 0)) ? b.noise : 1) *
        (isOps(w) ? wearNoiseFactor(z) : 1);
  const uncertainty = shared ? s : s * precision(l, p) * scatter(p.m);
  const y =
    Number(truth(w.seed, p.q, w.science)) +
    b.bias * (p.blind && !shared ? 0.5 : 1) *
      biasFactor(topicField(w.science, p.q), w.edition === 2, yearAt(w.t)) *
      normal(w.seed, "bias", g) +
    uncertainty * normal(w.seed, "read", l.id, p.q, n);
  p.data.push({ g, y: Math.round(y * 1000) / 1000, s: uncertainty, t: w.t,
    ...(p.blind && !shared ? { blind: true as const } : {}),
  });
  news(w, l, "reading", p.q, n ? 65 : 85);
}
// A specialist of a nearby field on the team makes the paper count there too.
function markJoint(l: Lab, p: Project) {
  if (!l.openFields) return;
  const s = l.institute;
  const partner = jointField(
    topicCode(p.q),
    p.team.map((i) => member(s, i)),
    specialties,
  );
  if (partner) p.joint = disciplines.indexOf(partner);
}

function registerHire(w: World, l: Lab, slot: number) {
  if (!w.departments) return;
  if (!l.openFields) {
    l.multidisciplinary = true; // Original careers unlocked every field.
    return;
  }
  for (const code of specialties(member(l.institute, slot))) {
    const field = disciplines.indexOf(code);
    if (!l.openFields.includes(field)) l.openFields.push(field);
  }
  if (l.openFields.length > 1) l.multidisciplinary = true;
}

const featureHooks = (w: World, l: Lab): FeatureHooks => ({
  book: (kind, n) => book(w, l, kind, n),
  news: (kind, weight = 60, q = -1) => news(w, l, kind, q, weight),
  view: () => projectView(w, l.id),
  run: (c, budget = l.cash) => {
    // An administration view lists no topics; every other rule stays the same.
    const v = projectView(w, l.id, true, true);
    if (!validateCommand({ ...v, lab: { ...v.lab, cash: Math.min(budget, l.cash) } }, c)) return undefined;
    const before = l.cash;
    apply(w, l, c);
    return l.cash - before;
  },
});

function apply(w: World, l: Lab, c: Command) {
  const { type: k, i = 0, q = 0, d = 0 } = c,
    z = l.devices[d],
    p = l.projects.find((p) => p.q === q)!;
  if(k==="history") return historyAction(l,w.t,c,(kind,n)=>book(w,l,kind,n));
  if(k==="correspond") return correspondenceAction(projectView(w, l.id), l, c, (kind, n) => book(w, l, kind, n));
  if(k==="group") return groupAction(l, w.t, c);
  if(k==="institution") return institutionAction(l, w.t, c);
  if(k==="science") return scienceCommandAction(l, yearAt(w.t), c);
  if(isFeatureCommand(k)) return featureAction(w,l,c,featureHooks(w,l));
  if(k==="raceAgainst" || k==="visit") return lifeAction(l,c,(kind,n)=>book(w,l,kind,n),w.t);
  if(councilCommand(w,l,c,(key,value)=>book(w,l,key,value),()=>projectView(w,l.id)))return;
  if(programAction(k))return applyProgram(l,c.q===undefined?undefined:p,w.t,k,(kind,n)=>book(w,l,kind,n));
  const ops = isOps(w);
  if (
    ops &&
    operationCommand(
      w,
      l,
      c,
      (kind, n) => book(w, l, kind, n),
      (kind, q, weight) => news(w, l, kind, q, weight),
      l.id === 0 && renewed(w),
    )
  )
    return;
  switch (k) {
    case "paidWork":
      l.paidWork = paidWorkOffer(l, w.t, i)!;
      delete member(l.institute, i).waypoint;
      break;
    case "buildWing":
      book(w, l, "expand", -wingCost(i));
      l.institute.wingBuild = { model: i, due: w.t + wingWeeks };
      break;
    case "expand":
    case "write":
    case "train":
    case "conference":
      academicCommand(
        w,
        l,
        c,
        (k, n) => book(w, l, k, n),
        (k, q, weight) => news(w, l, k, q, weight),
      );
      break;
    case "unfollow":
      delete l.watching![q];
      break;
    case "readTopic":
    case "follow":
      (l.watching??={})[q]=readablePapers(w,l.id).filter(p=>p.q===q).map(p=>p.a+"/"+q);
      break;
    case "subscribe":
      l.sub = !l.sub;
      break;
    case "grant": {
      const win =
        random(w.seed, k, l.id, w.t, i) <
        (w.campaign
          ? scaledAcceptance(w, l.id, acceptance(l, i, w.t))
          : b.approval[i]);
      // A refusal reopens sooner; commands logged before this rule keep the full wait.
      const retry = !win && w.campaign && l.id === 0 &&
        w.log.length >= (w.grantRetryStart ?? 0);
      l.grants[i] = w.t + (retry ? grantRetryWeeks : b.cooldown[i]);
      const amount = win ? grantAmount(l, i, yearAt(w.t)) : 0;
      if (win) book(w, l, k, amount);
      if (w.campaign) (l.applications ??= []).push([w.t, i, amount]);
      news(w, l, win ? "funded" : "denied");
      break;
    }
    case "recruit":
      book(w, l, "hire", -signingCost(i, d));
      appoint(l, i, d, l.id ? l.openFields : w.departments);
      registerHire(w, l, i);
      if (ops) signContract(member(l.institute, i), w.t, true);
      break;
    case "study":
      book(w, l, "train", -enroll(member(l.institute, i), w.t, d));
      news(w, l, "trained");
      break;
    case "dismiss": {
      const leavingSpec = member(l.institute, i).specialty;
      delete member(l.institute,i).desk;
      delete member(l.institute,i).waypoint;
      if (l.institute.posts) delete l.institute.posts[i];
      l.staff = l.staff.filter((n) => n !== i);
      onStaffDeparted(l, i, "dismissed", w.t, leavingSpec);
      break;
    }
    case "hire":
      book(w, l, k, -b.hireWeeks * b.salary[i - 1]);
      l.staff.push(i);
      registerHire(w, l, i);
      if (ops) signContract(member(l.institute, i), w.t, true);
      break;
    case "buy":
    case "prototype": {
      if (l.management) l.management.lastPurchase = w.t;
      book(
        w,
        l,
        k,
        -Math.floor(
          deviceCost(i, l, yearAt(w.t)) * (k === "buy" ? 1 : b.prototypeCost),
        ),
      );
      let pos = 0;
      while (l.devices.some((z) => z.x + grid(l) * z.y === pos)) pos++;
      const broken =
        k === "prototype" &&
        random(w.seed, k, l.id, l.devices.length) < b.prototypeRisk;
      l.devices.push({
        model: i,
        x: pos % grid(l),
        y: Math.floor(pos / grid(l)),
        epoch: 0,
        broken,
        ...(ops ? { condition: 100, serviced: w.t } : {}),
      });
      if (broken && l.id < w.human)
        timeline(w, l).breakdowns[l.devices.length - 1] = w.t;
      news(w, l, broken ? "broken" : "installed", -1, broken ? 95 : 55);
      break;
    }
    case "buyUsed": {
      const offer = projectView(w, l.id).usedOffers.find((o) => o.k === i);
      if (!offer) throw Error("Offer gone");
      if (l.management) l.management.lastPurchase = w.t;
      book(w, l, "buy", -offer.price);
      const period = usedPeriod(w.t) + "/";
      l.usedPurchases = [
        ...(l.usedPurchases ?? []).filter((key) => key.startsWith(period)),
        usedKey(w.t, i),
      ];
      let pos = 0;
      while (l.devices.some((z) => z.x + grid(l) * z.y === pos)) pos++;
      l.devices.push({
        model: offer.model,
        x: pos % grid(l),
        y: Math.floor(pos / grid(l)),
        epoch: 0,
        broken: false,
        condition: offer.condition,
      });
      news(w, l, "installed", -1, 55);
      break;
    }
    case "walk":
    case "desk":{
      const person=member(l.institute,i);
      person.waypoint={x:c.x!,y:c.y!};
      if(k==="desk")person.desk={...person.waypoint};
      break;
    }
    case "move":
      z.x = c.x!;
      z.y = c.y!;
      break;
    case "sell":
      book(w, l, "sell", resaleValue(l, d, w.t, readablePapers(w, l.id)));
      removeDevice(l, d, l.id < w.human ? timeline(w, l).breakdowns : undefined);
      news(w, l, "sold", -1, 50);
      break;
    case "retrofit":
      book(w,l,"retrofit",-retrofitPrice(l,z,yearAt(w.t)));
      z.retrofit=(z.retrofit??0)+retrofitYears(z,yearAt(w.t));
      z.epoch++;
      service(z,w.t,"calibrate");
      break;
    case "replace":
      book(w, l, "buy", -deviceCost(z.model, l, yearAt(w.t)));
      l.devices[d] = { ...z, epoch: z.epoch + 1, broken: false };
      for(const key of ["standard","compared","comparison","warranty","visits"] as const) delete l.devices[d][key];
      if (ops) service(l.devices[d], w.t, "replace");
      delete timeline(w, l).breakdowns[d];
      break;
    case "repair":
    case "calibrate":
      if (l.id < w.human) delete timeline(w, l).breakdowns[d];
      const fee=serviceFee(z,w.t);
      if(k==="calibrate"&&z.visits)z.visits--;
      z.broken = false;
      z.epoch++;
      if (ops) service(z, w.t, k);
      if(fee)book(w,l,k,-fee);
      if (l.id === 0 && w.campaign && k === "repair") {
        const ms = maintenanceStats(l);
        ms.manualInterventions++;
        ms.repairSpend += fee;
      }
      break;
    case "draft":
      l.drafts ??= {};
      l.drafts[q] = { m: c.m!, d, t: w.t };
      break;
    case "discardDraft":
      delete l.drafts![q];
      break;
    case "open":
      if(c.i!==undefined)delete member(l.institute,i).waypoint;
      if (l.drafts) delete l.drafts[q];
      const setup = w.science
        ? topicSetup(w.science, q, isDated(l), yearAt(w.t), l)
        : 0;
      if (w.science) book(w, l, "setup", -setup);
      const rule=requirement(l,q);
      const prep=prepIndex(l,q);
      if(prep>=0)wear(l.devices[prep]);
      const leadSlot = c.i ?? projectLead(l, q);
      const ownerGroup =
        c.i !== undefined && l.groups
          ? l.groups.list.find(
              (g) => g.active && g.leadId === member(l.institute, leadSlot).id,
            )
          : undefined;
      l.projects.push({
        ...(prep>=0?{prepDevice:l.devices[prep].model}:{}),
        ...(d===-1&&rule?.wait?{accessWeek:w.t+rule.wait}:{}),
        ...(w.campaign ? { spent: setup } : {}),
        ...(l.institute.wings?.length ? { setupPaid: setup } : {}),
        ...(ownerGroup ? { groupId: ownerGroup.id } : {}),
        q,
        d,
        m: c.m!,
        team: [leadSlot],
        effort: 0,
        data: [],
        status: "active",
        due: 0,
        j: -1,
        revised: false,
      });
      rememberPlan(w, l, l.projects[l.projects.length - 1]);
      news(w, l, "opened", q);
      break;
    case "assign":
      delete member(l.institute,i).waypoint;
      p.team.push(i);
      break;
    case "remove":
      p.team = p.team.filter((x) => x !== i);
      break;
    case "shared":
      book(w, l, k, -b.shared);
      if (p.spent !== undefined) p.spent += b.shared;
      measure(w, l, p, true);
      break;
    case "resume": {
      const free = l.staff.filter((i) => staffAvailable(l, i));
      p.team = p.team.filter((i) => free.includes(i));
      if (!p.team.length) p.team = [projectLead(l, q)];
      p.status = "active";
      p.due = 0;
      delete p.authors;
      p.j = -1;
      news(w, l, "resumed", q);
      break;
    }
    case "cancel":
      if(l.call?.q===q)delete l.call;
      if (l.id < w.human) delete timeline(w, l).estimates[q];
      if(l.council?.compute)l.council.compute=l.council.compute.filter(x=>x!==q);
      l.projects.splice(l.projects.indexOf(p), 1);
      break;
    case "submit":
    case "revise":
      if (k === "submit") {
        p.authors = p.team.map((i) => member(l.institute, i).id);
        delete p.rejectedAt;
        p.revised = false;
        p.j = i;
        const journal=journalFor(l,i);
        if(journal!==undefined){
          p.historic=journal;
          if(journalPolicy(journal).open)p.openAccess=true;
        }else delete p.historic;
        news(w, l, "notice", q, 70, true);
      } else p.revised = true;
      if(l.council?.compute)l.council.compute=l.council.compute.filter(x=>x!==q);
      p.status = "review";
      p.due = w.t + reviewDuration(p.historic,reviewWeeks(p.j, isDated(l), yearAt(w.t)));
      break;
  }
}
export function priority(papers: Paper[], q: number) {
  const valid = papers.filter((p) => p.q === q && p.p >= b.pre);
  return valid
    .filter((p) => p.t === Math.min(...valid.map((p) => p.t)))
    .map((p) => p.a);
}
// Prefer coverage of unserved research, then the least expensive model.
// Count a topic once, even if the same model supports several protocols.
export function investment(v: View, actions: Command[], focus: number, strategy: number) {
  const l = v.lab;
  const reserve = Math.max(policy.policies[strategy].reserve, 12 * (burn(l) + b.run));
  if (l.cash <= reserve || l.council?.orders || l.projects.some(active)) return;
  const started = new Set(l.projects.map((p) => p.q));
  const settled = new Set(v.papers.filter((p) => p.verification).map((p) => p.q));
  const ready = actions.some((a) => a.type === "open" && (!focus || fieldOf(a.q!, true) === focus - 1));
  const year = yearAt(v.t);
  const expanding = l.technology && l.openFields?.some((f) => f >= fields.length);
  const carryingReserve = equipmentReserve(l, year);
  if (carryingReserve && l.cash < reserve + carryingReserve + 156 * (burn(l) + IDLE_DEVICE)) return;
  const explore =
    expanding &&
    l.cash > reserve + carryingReserve + 156 * (burn(l) + IDLE_DEVICE) &&
    (!ready ||
      v.t - (l.management?.lastPurchase ?? 0) >=
        (l.devices.length >= (l.management?.starter ?? 0) + 3 ? 520 : 104));
  // A working multidisciplinary lab need not tie up more capital when it
  // already has funded projects to choose from and two purchased devices.
  if (
    !explore &&
    ready &&
    l.openFields?.some((f) => f >= fields.length) &&
    l.management &&
    l.devices.length >= l.management.starter + 2
  )
    return;
  // Shared facilities let small labs work without accumulating idle equipment.
  const future = explore
    ? opportunities(yearEnd(Math.min(endYear(v), year + 10)), v.papers, true, true, l.earlierTopics).filter(
        (q) =>
          researchFacility(q) && unlockYear(q, true) > year && l.openFields!.includes(fieldOf(q, true)),
      )
    : [];
  const owned = new Set(actions.filter((a) => a.type === "open" && a.d !== -1).map((a) => a.q));
  // Only publications visible to this lab count as competition. Never read future outcomes.
  const competition = new Set(
    v.papers.filter((p) => p.a !== l.id && p.t >= v.t - 520).map((p) => fieldOf(p.q, true)),
  );
  const candidates = v.available
    .concat(future)
    .filter(
      (q) =>
        !started.has(q) &&
        !settled.has(q) &&
        !(ready && !explore && researchFacility(q)) &&
        (!focus || fieldOf(q, true) === focus - 1) &&
        !owned.has(q) &&
        (!future.includes(q) ||
          !l.devices.some(
            (z) => currentFor(l, q, z) && fits(z.model, pilot[q].mode, topicField(true, q), 0, q),
          )),
    );
  if (!candidates.length) return;
  let best: Command | undefined;
  let score = 0;
  const weekly = burn(l);
  for (const c of actions) {
    if (c.type !== "buy" || l.devices.some((z) => z.model === c.i)) continue;
    const cost = deviceCost(c.i!, l, year);
    const ownership = l.management
      ? annualCost(cost, 0, IDLE_DEVICE, 26, breakRate(l, c.i!, v.t + 1))
      : cost;
    const left = l.cash - ownership - reserve - carryingReserve - weekly - b.run;
    if (left < 0 || ((marketFields(c.i!) || isDesk(c.i!)) && left < 156 * (weekly + IDLE_DEVICE)))
      continue;
    let benefit = 0,
      forecast = 0;
    for (const q of candidates) {
      if (left < topicSetup(v.science, q, isDated(l), year, l)) continue;
      const mode = topics(v.science)[q].mode;
      const field = topicField(v.science, q);
      const rule = requirement(l, q);
      if (rule) {
        const desk = rule.access === "multi" && prepIndex(l, q) < 0;
        if (
          desk
            ? !isPreparation(c.i!)
            : !fits(c.i!, mode, field, 0, q) || !currentFor(l, q, { model: c.i! })
        )
          continue;
        const delay = Math.max(0, unlockYear(q, true) - year);
        const rivalry = competition.has(fieldOf(q, true)) ? 1.2 : 1;
        // Budget-equivalent planning weights, not cash payments. Credit the
        // preparation step less than the primary instrument completing a pair.
        const gain =
          rule.access === "shared"
            ? rule.fee + rule.wait * b.run
            : rule.access === "theory"
              ? 350
              : rule.access === "multi"
                ? desk
                  ? 3000
                  : 14000
                : 6500;
        forecast +=
          (gain * pilot[q].interest * rivalry) /
          ((1 + delay * 0.15) * ageFactor({ model: c.i! }, year + delay));
        continue;
      }
      if (mode === 2 && deviceSigma(l, c.i!) >= DEVICELESS_SIGMA) continue;
      if (fits(c.i!, mode, field, 0, q) || fits(c.i!, mode, field, 1, q))
        benefit +=
          (mode === 2 ? 1 : 2) *
          (l.management
            ? projectValue(q, topicSetup(v.science, q, isDated(l), year, l)) / deviceSigma(l, c.i!)
            : 1);
    }
    if (l.technology && ready && l.management && l.devices.length >= l.management.starter + 2)
      benefit = 0;
    // Convert the forecast to units comparable to projectValue. When work
    // is already available, require the expected benefit to cover ownership.
    if (forecast > 0 && (!ready || forecast >= ownership)) benefit += forecast / 1000000;
    const value = benefit / Math.max(1, ownership);
    if (value > score) {
      best = c;
      score = value;
    }
  }
  return best;
}

// Skip building a full view on weeks where no urgent command could apply.
function needsAdministration(l: Lab, t: number) {
  return l.grants.some((due, i) => due <= t && (!i || l.rep >= 2)) ||
    l.devices.some(z => z.broken) ||
    l.projects.some(p => p.status === "revision" ||
      (active(p) && p.data.length >= pilot[p.q].review)) ||
    l.staff.some(i => {
      if (!i) return false;
      const p = member(l.institute, i);
      return p.offer || (p.contract ?? Infinity) <= t + OPS.renewalWindow;
    });
}

/** Fields with an unstarted available topic and a free instrument or no need for one (B2). */
export function startableFields(l: Lab, v: View) {
  const started = new Set(l.projects.map((p) => p.q));
  const busy = new Set(l.projects.filter(active).map((p) => p.d));
  const out = new Set<number>();
  for (const q of v.available) {
    const f = fieldOf(q, true);
    if (out.has(f) || started.has(q)) continue;
    const mode = pilot[q].mode,
      code = topicField(true, q);
    if (
      (mode === 2 && canShare(l, q)) ||
      l.devices.some(
        (z, d) =>
          !z.broken &&
          !busy.has(d) &&
          readyFor(l, q, z) &&
          (fits(z.model, mode, code, 0, q) || fits(z.model, mode, code, 1, q)),
      )
    )
      out.add(f);
  }
  return [...out];
}

export function planContext(l: Lab, v: View, plan: SciencePlan) {
  return {
    rows: deficits(l, v.t, plan),
    limit: institutionalScale(l).maxActiveProjects,
    hold: plan.hold === 1,
    startable: startableFields(l, v),
  };
}

function advance(w: World, focus?: number, strategy = 1, invest = false, sciencePlan?: SciencePlan) {
  if (w.campaign) {
    // Seal all intents against the same pre-step publications.
    const adminOnly = w.t % 4 !== 0;
    const plans = w.labs
      .slice(focus === undefined ? w.human : 0)
      .filter((l) => !l.dead && (!adminOnly || needsAdministration(l, w.t)))
      .map((l) => {
        const v = projectView(w, l.id, true, adminOnly);
        const plan = l.id === 0 ? strategy : (l.id - 1) % 3;
        const rival = l.id >= w.human;
        const permitted = rival
          ? w.t - (l.management?.lastPurchase ?? -Infinity) >= INVESTMENT_INTERVAL
          : invest;
        const shop = !adminOnly && permitted &&
          (!l.projects.some(active) || (!rival && !!l.institution)) &&
          (l.management?.lastPurchase === undefined || runwayWeeks(l, w.t) >= PAYROLL_RUNWAY_WEEKS) &&
          l.cash > policy.policies[plan].reserve;
        const actions = legalActions(v, false, shop, true);
        const extraCmds: Command[] = [];
        let c: Command;
        if (!rival && !adminOnly && l.institution && focus !== undefined) {
          // K1–K5 + B2–B3 unified institutional management round (shared budget & permissions)
          const pCtx = sciencePlan ? planContext(l, v, sciencePlan) : undefined;
          if (sciencePlan && pCtx) {
            const ss = scienceState(l);
            for (const r of pCtx.rows) {
              const runs =
                l.projects.some((p) => active(p) && fieldOf(p.q, true) === r.field) ||
                pCtx.startable.includes(r.field);
              if (runs) delete ss.waiting[r.field];
              else ss.waiting[r.field] ??= w.t;
            }
          }
          const ctx = createBudgetContext(l, burn(l), plan, w.t, permitted ? 1 : 0);
          // B7 preventive maintenance on idle worn devices when enabled
          if (maintenanceConfig(l).preventiveCare) {
            const busyDevs = new Set(l.projects.filter(active).map((p) => p.d));
            const wornIdx = l.devices.findIndex(
              (z, d) => !z.broken && !busyDevs.has(d) && (z.condition ?? 100) < 65,
            );
            if (wornIdx >= 0) {
              const fee = serviceFee(l.devices[wornIdx], w.t, "calibrate");
              if (ctx.availableCash - fee >= 16 * ctx.weeklyBurn) {
                const calCmd = actions.find((a) => a.type === "calibrate" && a.d === wornIdx);
                if (calCmd) {
                  extraCmds.push(calCmd);
                  ctx.availableCash -= fee;
                  maintenanceStats(l).preventiveServices++;
                }
              }
            }
          }
          // 1. K5: Independent research groups execute first with shared device queue & budget caps
          const groupCmds = evaluateGroupExecution(v, actions, focus, plan, ctx, sciencePlan);
          extraCmds.push(...groupCmds);
          // 2. General institute decision (urgent grants/repairs/revisions/retentions/submissions/projects)
          c = careerDecision(
            l,
            w.t,
            actions,
            v.papers,
            random(w.seed, "career/plan", w.t, l.id),
            focus,
            plan,
            w.protocols,
            { runway: runwayWeeks(l, w.t), burn: burn(l) },
            false,
            pCtx,
          );
          // Prevent general manager from duplicating a project/device/staff already claimed by a group
          if (
            c.type === "open" &&
            extraCmds.some(
              (gc) =>
                gc.type === "open" &&
                (gc.q === c.q || (gc.d !== undefined && gc.d >= 0 && gc.d === c.d)),
            )
          ) {
            c = { type: "week" };
          }
          // 3. K4 (campus/wings/rooms), K2 (staff continuity & hiring), K3 (equipment lifecycle)
          if (c.type === "week" || c.type === "open") {
            const k4 = evaluateCampusProposal(v, actions, focus, plan, ctx);
            if (k4) {
              c = k4;
            } else {
              const k2 = evaluateStaffingProposal(v, actions, focus, plan, ctx, sciencePlan);
              if (k2) {
                c = k2;
              } else {
                const k3 =
                  evaluateEquipmentProposal(
                    v,
                    actions,
                    focus,
                    plan,
                    permitted && !l.council?.orders,
                    ctx,
                    sciencePlan,
                  ) ??
                  (shop && ctx.remainingDeviceAuth > 0 && l.institution.permissions.modernize
                    ? investment(v, actions, focus, plan)
                    : undefined);
                if (k3) c = k3;
              }
            }
          }
          // Validate every extra group command against actions (or allow open with lead slot i)
          return { l, c, extraCmds };
        }
        c = careerDecision(
          l,
          w.t,
          actions,
          v.papers,
          random(w.seed, "career/plan", w.t, l.id),
          l.id === 0 ? focus : 0,
          plan,
          w.protocols,
          !adminOnly
            ? { runway: runwayWeeks(l, w.t), burn: burn(l) }
            : undefined,
          adminOnly,
        );
        if (rival && shop && c.type === "open" && l.staff.length === 1 &&
            runwayWeeks(l, w.t) === Infinity &&
            l.cash > policy.policies[plan].reserve + 104 * b.salary[0] &&
            actions.some(a => a.type === "open" && a.q !== c.q && (a.d === -1 || a.d !== c.d)))
          c = actions.find(a => a.type === "hire" && a.i === 1) ?? c;
        if (shop && (c.type === "week" || c.type === "open"))
          c = investment(v, actions, rival ? 0 : focus ?? 0, plan) ?? c;
        // A manager without a field mandate may open a new specialty before exhausting the old one.
        if (
          !rival &&
          shop &&
          !focus &&
          l.technology &&
          l.openFields &&
          !l.openFields.some((f) => f >= fields.length) &&
          yearAt(w.t) >= 1910 &&
          c.type === "open" &&
          runwayWeeks(l, w.t) === Infinity &&
          l.cash > 208 * (burn(l) + IDLE_DEVICE) + policy.policies[plan].reserve
        ) {
          const prospective = legalActions(
            { ...v, departments: undefined, available: [] },
            false,
            true,
            true,
          );
          c =
            growthHire(
              l,
              w.t,
              actions.filter(
                (a) =>
                  a.type !== "open" &&
                  (a.type !== "recruit" ||
                    profileFor(a.d!)?.fields.some((code) => disciplines.indexOf(code) >= fields.length)),
              ),
              v.papers,
              burn(l),
              prospective,
            ) ?? c;
        }
        if (rival && shop && l.openFields && yearAt(w.t) >= 1906 && runwayWeeks(l,w.t) === Infinity &&
            !l.openFields.some(i => i >= fields.length) &&
            (c.type === "open" || c.type === "week")) {
          const recruits = actions.filter(a => a.type === "recruit" &&
            l.cash - signingCost(a.i!, a.d!) >= policy.policies[plan].reserve +
              208 * (burn(l) + b.salary[a.i! - 1]) &&
            profileFor(a.d!)!.fields.some(code => disciplines.indexOf(code) >= fields.length));
          if (recruits.length) c = recruits[(l.id + yearAt(w.t)) % recruits.length];
        }
        const market: Command[] = [];
        if (!adminOnly && l.openFields && (c.type === "week" || c.type === "open") &&
            l.management && l.devices.length > l.management.starter &&
            l.cash < 52 * burn(l) && runwayWeeks(l,w.t) < PAYROLL_RUNWAY_WEEKS) {
          // A shared route still works after selling an idle optional instrument.
          // Never release a device reserved for an active project or draft.
          const optional = l.devices.flatMap((_,d): Command[] =>
            d >= l.management!.starter && canSell(l,d) ? [{ type:"sell", d }] : []);
          const sale = growthSale(l,w.t,optional,v.papers,burn(l));
          if (sale) { market.push(sale); c = sale; }
        }
        if (!adminOnly && c.type === "week" && l.openFields) {
          for (const a of actions)
            if (a.type === "buy" && l.cash - deviceCost(a.i!, l, yearAt(w.t)) >= policy.policies[plan].reserve)
              market.push(a);
          l.devices.forEach((_, d) => {
            if (canSell(l, d)) market.push({ type: "sell", d });
          });
          const weekly = burn(l);
          c = growthSale(l, w.t, market, v.papers, weekly) ??
            (shop && !l.council?.orders ? growthPurchase(l, w.t, actions, market, v.papers, weekly) : undefined) ?? c;
          if (c.type === "week" && !l.projects.some(active) && !actions.some(a => a.type === "open")) {
            // A new specialty may unlock listings hidden in the current view.
            const prospective = shop && !l.council?.orders
              ? legalActions({ ...v, departments: undefined, available: [] }, false, true, true)
              : [];
            c = growthHire(l, w.t, actions, v.papers, weekly, prospective) ?? c;
          }
        }
        if (c.type !== "week" && !actions.includes(c) && !market.includes(c))
          throw Error("Invalid management action");
        return { l, c, extraCmds };
      });
    for (const { l, c, extraCmds } of plans) {
      for (const gc of extraCmds) {
        if (validateCommand(viewFor(w, l.id, gc), gc)) apply(w, l, gc);
      }
      if (c.type === "week") continue;
      if (extraCmds.length === 0 || validateCommand(viewFor(w, l.id, c), c)) {
        apply(w, l, c);
      }
    }
    // B2/B8: Allow up to 2 follow-up planning steps when rebalancing multi-staff shares
    const ownLab = w.labs[0];
    if (!adminOnly && sciencePlan?.shares?.length && !ownLab.dead && w.human === 1) {
      for (let k = 0; k < 2; k++) {
        const v2 = projectView(w, 0, true);
        const acts2 = legalActions(v2, false, false, true);
        const c2 = careerDecision(
          ownLab,
          w.t,
          acts2,
          v2.papers,
          random(w.seed, "career/plan/extra", w.t, k),
          0,
          strategy,
          w.protocols,
          { runway: runwayWeeks(ownLab, w.t), burn: burn(ownLab) },
          false,
          planContext(ownLab, v2, sciencePlan),
        );
        if (!["open", "assign", "remove", "resume"].includes(c2.type) || !acts2.includes(c2))
          break;
        apply(w, ownLab, c2);
      }
    }
  } else {
    const bots = w.labs.slice(w.human).filter((l) => !l.dead);
    const intents = bots.map((l) => {
      const v = projectView(w, l.id);
      const c = decideAI(v, random(w.seed, "ai", w.t, l.id));
      return validateCommand(v, c) ? c : { type: "week" };
    });
    bots.forEach((l, i) => apply(w, l, intents[i]));
  }
  const before = w.labs.map((l) =>
    l.projects.some(
      (p) =>
        (p.status === "review" && p.due <= w.t + 1) ||
        (w.campaign && active(p)),
    )
      ? readablePapers(w, l.id)
      : [],
  );
  const annual = w.campaign && yearAt(w.t + 1) !== yearAt(w.t);
  const previousYear = annual ? yearAt(w.t) : 0;
  w.t++;
  if(w.labs[0].history) historyWeek(w,(key,n)=>book(w,w.labs[0],key,n),()=>news(w,w.labs[0],"historic",-1,94));
  for (const l of w.labs) {
    if (l.dead) continue;
    if(labWeek(l,w.t))news(w,l,"installed",-1,55);
    academicWeek(w, l, (k, q, weight) => news(w, l, k, q, weight));
    syncInstitutionWeek(l, w.t);
    if (annual) {
      if (l.management) l.management.year = yearAt(w.t);
      if (l.standing !== undefined)
        l.standing = standing(l.id, w.papers, w.t, l.fields);
      if (l.id === 0 && l.openFields)
        evaluateIdentity(l, w.papers, w.t, yearAt(w.t));
      book(w, l, "stipend", annualSupport(l, w.t) + outreachBonus(l));
      if (
        tightFunding(w.t, isDated(l)) !== tightFunding(w.t - 1, isDated(l))
      )
        news(
          w,
          l,
          tightFunding(w.t, isDated(l)) ? "tight" : "recovery",
          -1,
          85,
        );
      const levy = reserveLevy(l.cash, l, yearAt(w.t));
      if (levy) book(w, l, "reserve", -levy);
      if (
        [1915, 1930, 1946, 1961, 1976, 1991, 2001, 2011, 2021, 2026, 2027, 2041, 2071].includes(
          previousYear + 1,
        )
      )
        news(w, l, "era", -1, 85);
    }
    if (!w.campaign && w.t % 52 === 0)
      book(w, l, "stipend", b.stipend * Math.min(l.rep, b.repCap));
    const paidWork = l.paidWork;
    if (paidWork) {
      book(w, l, "paidWork", paidWork.payment);
      delete l.paidWork;
    }
    if (l.cash < burn(l) && !rescued(w, l, burn(l))) {
      l.dead = true;
      news(w, l, "bankrupt", -1, 100);
      continue;
    }
    book(w, l, "overhead", -operatingCost(l));
    if (upkeep(l)) book(w, l, "upkeep", -upkeep(l));
    if (l.institution) {
      const extraGroups = Math.max(
        0,
        (l.groups?.list ?? []).filter((g) => g.active).length - 1,
      );
      if (extraGroups > 0) {
        book(w, l, "coordination", -extraGroups * GROUP_COORDINATION_OVERHEAD);
      }
    }
    if (l.staff.length > 1)
      book(
        w,
        l,
        "pay",
        -l.staff.slice(1).reduce((s, i) => s + b.salary[i - 1], 0),
      );
    if (l.cash < burn(l) * 4 && l.cash + burn(l) >= burn(l) * 4)
      news(w, l, "low", -1, 100);
    const ops = isOps(w);
    const faster = renewed(w);
    const working = new Set<number>();
    if (paidWork) working.add(paidWork.slot);
    for (const p of l.projects) {
      if (active(p)) {
        if(p.reservedUntil && p.reservedUntil<=w.t){
          measure(w,l,p,false,true);
          delete p.reservedUntil;
        }
        if(l.auditWeek===w.t || (p.accessWeek??0)>=w.t)continue;
        const z = l.devices[p.d];
        if (z?.broken) {
          if (l.id === 0 && w.campaign) maintenanceStats(l).lostExperimentWeeks++;
          continue;
        }
        if (z && l.id === 0 && w.campaign) maintenanceStats(l).activeDeviceWeeks++;
        if (
          z &&
          random(w.seed, "failure", w.t, l.id, p.d) <
            breakRate(l, z.model, w.t) * (l.technology?ageFactor(z,yearAt(w.t)):1) *
              (ops ? wearBreakFactor(z) : 1) *
              difficultyFactor(w, l.id, "failure")
        ) {
          if (l.id === 0 && w.campaign) {
            const ms = maintenanceStats(l);
            ms.uniqueBreakdowns++;
            const mCfg = maintenanceConfig(l);
            const repairFee = serviceFee(z, w.t, "repair");
            const workingCount = l.devices.filter((d) => !d.broken).length;
            // B7: Permitted auto-minor-repair for non-critical devices within 12-week reserve
            if (
              mCfg.autoMinorRepair &&
              workingCount > 1 &&
              repairFee <= 3000 &&
              l.cash - repairFee >= 12 * burn(l)
            ) {
              z.epoch++;
              if (ops) service(z, w.t, "repair");
              if (repairFee) book(w, l, "repair", -repairFee);
              ms.autoRepairs++;
              ms.repairSpend += repairFee;
              continue;
            }
          }
          z.broken = true;
          if (l.id < w.human) timeline(w, l).breakdowns[p.d] = w.t;
          if (l.id === 0 && w.campaign && maintenanceConfig(l).coalesceNotices) {
            const ss = scienceState(l);
            ss.lastNoticeWeek ??= {};
            const prevNotice = ss.lastNoticeWeek[p.d];
            if (prevNotice !== undefined && w.t - prevNotice < 4) {
              maintenanceStats(l).coalescedNotices++;
            } else {
              ss.lastNoticeWeek[p.d] = w.t;
              news(w, l, "broken", p.q, 100);
            }
          } else {
            news(w, l, "broken", p.q, 100);
          }
          continue;
        }
        book(w, l, "run", -b.run);
        if (p.spent !== undefined) p.spent += b.run;
        if (ops) {
          if (z) wear(z);
          for (const i of p.team) working.add(i);
        }
        const power = staffPower(p.team);
        const productivity = teamFactor(l, p.team, p.q, w.science);
        for (const i of p.team) {
          const person = member(l.institute, i);
          if (w.science) recordFieldWeek(person, fieldOf(p.q, true));
          workWeek(person);
        }
        if (l.id === 0 && w.campaign && l.openFields)
          recordEffort(l, w.t, yearAt(w.t), fieldOf(p.q, true), p.team.length);
        const factor = w.campaign ? unexpected(w.seed, w.t, l.id, p.q) : 1;
        if (l.management && factor === 0) learn(p);
        if (factor !== 1) news(w, l, factor ? "insight" : "setback", p.q, 70);
        const rate = w.campaign
          ? researchRate(l, p.q, before[l.id]).percent / 100
          : 1;
        p.effort += Math.round(
          (1000 *
            (faster ? paceFactor(l, w.t, p.d) : 1) * floorRate(l,p) * power ** 0.8 *
            workRate(p.m) * instrumentRate(l, p.d, p.q) * councilRate(l,p,w.t) * (p.blind ? 0.8 : 1) *
            factor * lessonFactor(p) *
            rate *
            productivity *
            (ops ? vigor(l, p.team) : 1)) /
            (w.campaign ? policy.effortFactor : 1),
        );
        while (
          p.effort >= threshold(w.seed, l.id, p.q, p.data.length, w.science)
        ) {
          p.effort -= threshold(w.seed, l.id, p.q, p.data.length, w.science);
          measure(w, l, p);
          if (discovery(w.seed,w.t,l,p)) {
            p.discovery = w.t;
            measure(w,l,p,false,false,p.data[p.data.length-1].g);
            news(w,l,"discovery",p.q,88);
          }
        }
      } else if (p.status === "review" && p.due <= w.t) {
        const e = evidence(p.data);
        if (reviewCriteria(w.science, p, p.j).requiresRevision) {
          p.status = "revision";
          news(w, l, "revision", p.q, 100);
          continue;
        }
        if (
          w.campaign &&
          (reviewCriteria(w.science, { ...p, revised: false }, p.j)
            .requiresRevision ||
            random(w.seed, "review", l.id, p.q, p.j, p.data.length) <
              reviewRisk(p, p.j))
        ) {
          if (l.management) learn(p);
          p.rejectedAt = p.data.length;
          p.status = "revision";
          news(w, l, "rejected", p.q, 95);
          continue;
        }
        const previous = before[l.id].filter(
          (r) =>
            r.q === p.q ||
            r.q ===
              (w.campaign
                ? parentOf(p.q, isDated(l))
                : topics(w.science)[p.q].requires),
        );
        const verification =
          previous.some((r) => r.q === p.q && r.a !== l.id && r.p >= b.pre) &&
          e.p >= b.pre &&
          evidence(p.data.filter((x) => x.g !== "common")).p >= b.pre;
        const refs = previous.map((r) => r.a + "/" + r.q);
        credit(l, p, false, verification);
        const first =
          !!w.edition &&
          e.p >= b.pre &&
          !w.papers.some((r) => r.q === p.q && r.p >= b.pre);
        const reused=previous.filter(r=>{
          if(r.a===l.id)return false;
          const source=w.labs[r.a].projects.find(x=>x.q===r.q);
          return source?.deposited!==undefined||source?.software!==undefined;
        }).map(r=>r.a+"/"+r.q);
        w.papers.push({
          ...(p.historic!==undefined?{historic:p.historic}:{}),
          ...(reused.length?{reused}:{}),
          ...(p.openAccess ? {openAccess:true as const}:{}),
          ...(first ? { priority: true as const } : {}),
          ...(p.authors ? { authors: [...p.authors] } : {}),
          t: w.t,
          a: l.id,
          q: p.q,
          j: p.j,
          p: e.p,
          groups: e.groups,
          refs,
          verification,
        });
        p.status = "published";
        markJoint(l, p);
        l.rep += journalPoints(p.j) + (p.historic===undefined?0:journalPolicy(p.historic).prestige) + Number(verification);
        const royalty = paperPay(
            p,
            p.j,
            !!w.campaign,
            !!w.edition,
            yearAt(w.t), l,
          );
        if(l.id===0 && w.edition===2)p.royalty=royalty;
        book(w,l,"royalty",royalty);
        news(w, l, "published", p.q, 91, true);
        if (ops)
          for (const i of p.team) encourage(member(l.institute, i), 8);
        if (p.joint !== undefined) news(w, l, "joint", p.q, 90);
        if (first) {
          l.rep += economy.priorityRep;
          book(w, l, "priority", economy.priorityPay);
          news(w, l, "priority", p.q, 92);
        }
        for (const r of previous) {
          if(reused.includes(r.a+"/"+r.q))w.labs[r.a].rep++;
          w.labs[r.a].rep++;
          const cited = w.labs[r.a].projects.find((x) => x.q === r.q);
          if (cited) credit(w.labs[r.a], cited, true);
          news(w, w.labs[r.a], "cited", r.q);
        }
      }
    }
    if(l.call)settleCall(l,w.t,(kind,n)=>book(w,l,kind,n));
    if (ops)
      staffWeek(w, l, working, (kind, q, weight) =>
        news(w, l, kind, q ?? -1, weight),
      );
    syncDepartedLeads(l);
    tidyFloor(l,true);
  }
  for (const prize of jury(w)) {
    for (const l of w.labs) l.institute.prizes.push(prize);
    const winner = w.labs[prize.lab];
    if (winner.dead) continue;
    winner.rep += 3;
    if (prize.author !== undefined) {
      const author = scientistById(winner.institute, prize.author);
      author.awards++;
      author.fame += 6;
    }
    book(w, winner, "prize", prize.money);
    news(w, winner, "prize", prize.q, 95);
  }
  const player=w.labs[0];
  if(player.life){
    lifeWeek(w,()=>readablePapers(w,0),(kind,n)=>book(w,player,kind,n),kind=>news(w,player,kind,-1,94));
    if(!player.dead&&player.cash<0&&!rescued(w,player,0)){ player.dead=true; news(w,player,"bankrupt",-1,100); }
  }
  if (!player.dead) featureWeek(w, featureHooks(w, player));
  for (const l of w.labs.slice(0, w.human)) trackRunway(w, l);
}
/** Insolvency opens a rescue instead of ending a renewed career, while rescues are left. */
const rescued = (w: World, l: Lab, need: number) =>
  l.id === 0 && renewed(w) && holdCreditors(w, l, need, featureHooks(w, l));
function trackRunway(w: World, l: Lab) {
  const info = timeline(w, l);
  if (l.cash < burn(l) * 4) info.lowSince ??= w.t;
  else delete info.lowSince;
}
/** Later topics stay hidden from every lab until the log reaches the marker. */
function gateTopics(w: World) {
  const earlier = w.log.length < (w.topicsStart ?? 0);
  if (!!w.labs[0].earlierTopics === earlier) return;
  for (const l of w.labs) {
    if (earlier) l.earlierTopics = true;
    else delete l.earlierTopics;
  }
}
export function step(w: World, c: Command = { type: "week" }, a = 0) {
  gateTopics(w);
  if (
    !Number.isInteger(a) ||
    a < 0 ||
    a >= w.human ||
    (c?.type === "week" && Object.keys(c).length === 1
      ? w.t >= endWeek(w) ||
        w.labs.slice(0, w.human).some((h) => h.dead)
      : !validateCommand(viewFor(w, a, c), c))
  )
    throw Error("Invalid action");
  if (c.type === "delegate") {
    if (w.human !== 1) throw Error("Solo career only");
    const target =
      c.n === undefined ? yearEnd(c.i!) : Math.min(yearEnd(c.i!), w.t + c.n);
    let authorized = c.invest === 1;
    while (w.t < target && !w.labs[0].dead) {
      const lab = w.labs[0];
      const before = lab.devices.length;
      const recurring = c.invest === 2 &&
        w.t - (lab.management?.lastPurchase ?? -Infinity) >= INVESTMENT_INTERVAL;
      advance(w, c.m, c.x, authorized || recurring, c.plan);
      if (lab.devices.length > before) authorized = false;
      // The creditor meeting is the player's to answer; delegating again accepts the default.
      if (lab.features?.rescue?.open?.since === w.t) break;
      if (c.y === 1 && w.labs[0].cash < 12 * burn(w.labs[0])) {
        revokeUnappliedPermissions(w.labs[0]);
        break;
      }
    }
  } else if (c.type === "week") advance(w);
  else if (c.type === "future") w.future = true;
  else {
    apply(w, w.labs[a], c);
    tidyFloor(w.labs[a],false);
    trackRunway(w, w.labs[a]);
  }
  w.log.push([a, c]);
  return w;
}
/** Weeks before a refused grant can be requested again. */
export const grantRetryWeeks = 8;
export const pack = [version, demo.version, b.version, digest].join("/");
const worldPack = (s: World, edition = editionKey) =>
  (s.science
    ? pack +
      "/" +
      scienceKey +
      (s.campaign ? "/" + careerKey : "") +
      (s.edition ? "/" + edition : "")
    : pack) + "/" + instituteVersion;
/** Current pack, or one from before the latest expansion topics were appended. */
const knownPack = (s: World, saved: unknown) =>
  saved === worldPack(s) ||
  (!!s.edition && legacyEditionKeys.some((key) => saved === worldPack(s, key)));
export function serialize(w: World) {
  if (w.campaign)
    return JSON.stringify({
      pack: worldPack(w),
      seed: w.seed,
      protocols: w.protocols,
      edition: w.edition,
      departments: w.departments,
      // Fixed format identifiers preserve current saves without branching the simulation.
      fieldKit: w.labs[0].openFields ? 3 : undefined,
      specialistHiring: w.labs[0].openFields ? true : undefined,
      identity: w.identity,
      fieldStart: 0,
      learningStart: 0,
      operations: 1,
      payroll: 1,
      difficulty: w.difficulty,
      scenario: w.labs[0].life?.start,
      historical: w.labs[0].history?1:undefined,
      growth: 2,
      management: 3,
      technology: w.labs[0].technology,
      institution: w.labs[0].institution ? 1 : undefined,
      legacy: w.legacy,
      environmentStart: w.environmentStart ?? 0,
      grantRetryStart: w.grantRetryStart ?? 0,
      renewalStart: w.renewalStart ?? 0,
      topicsStart: w.topicsStart ?? 0,
      commands: w.log,
    });
  const { timeline: ignored, ...snapshot } = w;
  const start = w.science ? 0 : undefined;
  return JSON.stringify({ pack: worldPack(w), fieldStart: start, learningStart: start, snapshot });
}

/** Log indexes from which newer rules apply, in the order serialize() writes them. */
const MARKERS = ["environmentStart", "grantRetryStart", "renewalStart", "topicsStart"] as const;
type Marker = (typeof MARKERS)[number];

/** Commands replayed between two progress reports. */
const PROGRESS_STEP = 100;

export function restore(input: string, onProgress?: (done: number) => void): World {
  if (input.length > 5000000) throw Error("Size");
  let obj = JSON.parse(input);
  const campaign = Array.isArray(obj.commands);
  const source = campaign ? obj : obj.snapshot;
  const log = campaign ? obj.commands : source?.log;
  if (!Array.isArray(log) || log.length > (campaign ? CAREER_LOG_LIMIT : 10000) ||
      typeof source.seed !== "string" || source.seed.length > 80 ||
      (!campaign && ![1, 2].includes(source.human))) throw Error("Invalid save");
  const w = createWorld(source.seed, campaign ? 1 : source.human,
    campaign || source.science, campaign, campaign ? obj.departments : undefined);
  if (!knownPack(w, obj.pack)) throw Error("Pack");
  // Upgrade an earlier expansion pack in place; the next save writes the current one.
  obj = { ...obj, pack: worldPack(w) };
  if (source.identity !== undefined) w.identity = identity(source.identity);
  if (campaign) {
    if(obj.technology===undefined)for(const l of w.labs)delete l.technology;
    if(obj.institution===undefined)for(const l of w.labs)delete l.institution;
    if (obj.difficulty !== undefined) {
      if (obj.difficulty !== 0 && obj.difficulty !== 2) throw Error("Difficulty");
      setDifficulty(w, obj.difficulty);
    }
    if(obj.scenario!==undefined) setScenario(w,obj.scenario);
    if(obj.historical===1) enableHistory(w);
    if (obj.legacy !== undefined) setLegacy(w, obj.legacy);
    // Commands before a marker replay with the rules they were played under.
    const markers: Partial<Record<Marker, number>> = {};
    for (const key of MARKERS) {
      const start = obj[key] ?? log.length;
      if (!Number.isInteger(start) || start < 0 || start > log.length) throw Error("Invalid save");
      if (start) w[key] = start;
      markers[key] = start;
    }
    // Add the markers an older save lacks, in the order serialize() writes them.
    if (MARKERS.some((key) => obj[key] === undefined)) {
      const { commands, environmentStart, grantRetryStart, renewalStart, topicsStart, ...header } = obj;
      obj = { ...header, ...markers, commands };
    }
    if (serialize(w) !== JSON.stringify({ ...obj, commands: [] }))
      throw Error("Unsupported career rules");
  }
  let skipped = 0;
  for (const [i, [lab, command]] of log.entries()) {
    if (onProgress && i % PROGRESS_STEP === 0) onProgress(i / log.length);
    try {
      step(w, command, lab);
    } catch (e) {
      // A rule or content update can make an old command illegal: rivals act
      // differently, projects take another length. Careers drop that command
      // and continue from the nearest valid state instead of losing the save.
      // step() rejects before changing the world, so nothing is half applied.
      if (!campaign || (e as Error).message !== "Invalid action") throw e;
      skipped++;
      // The markers are log indexes: move them with the commands that follow.
      for (const key of MARKERS) if (w.log.length < (w[key] ?? 0)) w[key]!--;
    }
  }
  gateTopics(w);
  const replayed = skipped
    ? {
        ...obj,
        ...Object.fromEntries(MARKERS.map((key) => [key, w[key] ?? 0])),
        commands: w.log,
      }
    : obj;
  if (serialize(w) !== JSON.stringify(replayed)) throw Error("Invalid save");
  replaySkips.set(w, skipped);
  return w;
}
const replaySkips = new WeakMap<World, number>();
/** Commands a restored career dropped because the current rules reject them. */
export const skippedOnRestore = (w: World) => replaySkips.get(w) ?? 0;

export function autoWeek(w: World, strategy = 1) {
  if (w.human !== 0 || w.t >= endWeek(w))
    throw Error("AI worlds only");
  advance(w, undefined, strategy);
}
