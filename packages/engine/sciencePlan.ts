import type { Lab, Paper } from "../contracts";
import { b, disciplines, fields, names as fieldNames } from "../content";
import { fieldOf, member } from "./academy";
import { matchesField } from "./development";

/**
 * Scientific career plan, effort tracking, scientific identity (B2, B3, B5),
 * and maintenance load telemetry/automation (B7).
 *
 * Pure & deterministic: never mutates state on read, never consumes RNG,
 * and replays identically from command logs.
 */
export type SciencePlan = {
  v: 1;
  /** [discipline index, percent] pairs; percents are integers summing to 100. */
  shares?: [number, number][];
  /** 1 lets the manager review new fields; 0 keeps the open ones only. */
  expand?: 0 | 1;
  /** Fields the manager should prefer when it expands (discipline indexes). */
  prefer?: number[];
  /** 1 keeps a blocked share's capacity idle instead of lending it to other targets. */
  hold?: 1;
};

export type ExpansionRecord = { t: number; field: number; reason: string };

export type IdentityKind = 0 | 1 | 2 | 3;

export type IdentityRecord = {
  /** Year of the assessment that proposed the title. */
  year: number;
  /** Leading fields, strongest first (discipline indexes). */
  fields: number[];
  /** Institution kind: 0 laboratory, 1 institute, 2 research centre, 3 international institute. */
  kind: IdentityKind;
  /** Proposed localized title "TR|EN". */
  title: string;
  /** "proposed" until the player answers; "accepted" or "declined" after. */
  status: "proposed" | "accepted" | "declined";
  /** Year player accepted/declined, if answered. */
  decidedYear?: number;
};

export type MaintenanceConfig = {
  /** Automatically repair routine non-critical breakdowns within reserve. */
  autoMinorRepair: boolean;
  /** Coalesce repeated breakdown notices for the same device within 4 weeks. */
  coalesceNotices: boolean;
  /** Preventive calibration when condition falls below threshold (65). */
  preventiveCare: boolean;
};

export type MaintenanceMetrics = {
  uniqueBreakdowns: number;
  activeDeviceWeeks: number;
  lostExperimentWeeks: number;
  repairSpend: number;
  manualInterventions: number;
  autoRepairs: number;
  preventiveServices: number;
  coalescedNotices: number;
};

export type ScienceState = {
  /** Researcher-weeks of the recent past as [week, discipline, weeks]. */
  effort: [number, number, number][];
  /** Researcher-weeks per calendar year and discipline. */
  years: Record<number, number[]>;
  /** Week since which a share has had no project it could run. */
  waiting: Record<number, number>;
  /** Recorded automatic scientific expansions (B3). */
  expansions: ExpansionRecord[];
  lastReview?: number;
  /** Optional target discipline intent recorded before the discipline opens (B1). */
  intent?: number;
  /** Institutional scientific identity history & pending proposals (B5). */
  identity?: IdentityRecord[];
  /** Consecutive annual dominance tracker: [fieldIndex, consecutiveYears]. */
  dominantStreak?: [number, number];
  /** Last calendar year identity was evaluated. */
  lastIdentityYear?: number;
  /** Active accepted scientific title (only when player accepted; never overrides custom lab name). */
  activeTitle?: string;
  /** Maintenance automation & notice settings (B7). */
  maintenance?: MaintenanceConfig;
  /** Maintenance telemetry counters (B7). */
  maintenanceStats?: MaintenanceMetrics;
  /** Last breakdown notice week per device index for notice coalescing (B7). */
  lastNoticeWeek?: Record<number, number>;
};

/** Weeks over which the realized shares are measured. */
export const PLAN_WINDOW = 52;
/** At most this many fields in one plan. */
export const MAX_PLAN_FIELDS = 6;
const KEEP = 2 * PLAN_WINDOW;

export const DEFAULT_MAINTENANCE_CONFIG: MaintenanceConfig = {
  autoMinorRepair: false,
  coalesceNotices: true,
  preventiveCare: false,
};

export function encodeMaintenanceConfig(m: MaintenanceConfig): number {
  return (
    (m.autoMinorRepair ? 1 : 0) |
    (m.coalesceNotices ? 2 : 0) |
    (m.preventiveCare ? 4 : 0)
  );
}

export function decodeMaintenanceConfig(mask: number): MaintenanceConfig {
  return {
    autoMinorRepair: !!(mask & 1),
    coalesceNotices: !!(mask & 2),
    preventiveCare: !!(mask & 4),
  };
}

const isIndex = (x: unknown) =>
  Number.isInteger(x) && (x as number) >= 0 && (x as number) < disciplines.length;

/** Structural check shared by the interface and the engine. */
export function validPlan(plan: unknown): plan is SciencePlan {
  if (!plan || typeof plan !== "object" || Array.isArray(plan)) return false;
  const p = plan as Record<string, unknown>;
  const keys = Object.keys(p);
  if (
    p.v !== 1 ||
    keys.some((k) => !["v", "shares", "expand", "prefer", "hold"].includes(k))
  )
    return false;
  if ("expand" in p && p.expand !== 0 && p.expand !== 1) return false;
  if ("hold" in p && p.hold !== 1) return false;
  if ("prefer" in p) {
    const list = p.prefer;
    if (
      !Array.isArray(list) ||
      !list.length ||
      list.length > MAX_PLAN_FIELDS ||
      !list.every(isIndex) ||
      new Set(list).size !== list.length
    )
      return false;
  }
  if ("shares" in p) {
    const list = p.shares;
    if (!Array.isArray(list) || !list.length || list.length > MAX_PLAN_FIELDS)
      return false;
    let sum = 0;
    const seen = new Set<number>();
    for (const row of list) {
      if (!Array.isArray(row) || row.length !== 2 || !isIndex(row[0]))
        return false;
      const share = row[1];
      if (!Number.isInteger(share) || share < 1 || share > 100 || seen.has(row[0]))
        return false;
      seen.add(row[0]);
      sum += share;
    }
    if (sum !== 100) return false;
  }
  return true;
}

/** Problems of a share list as the player types it (interface messages). */
export function shareProblems(rows: { field: number; share: number }[]) {
  const out: ("duplicate" | "unknown" | "negative" | "total" | "fraction" | "many")[] = [];
  if (rows.length > MAX_PLAN_FIELDS) out.push("many");
  if (rows.some((r) => !isIndex(r.field))) out.push("unknown");
  if (new Set(rows.map((r) => r.field)).size !== rows.length) out.push("duplicate");
  if (rows.some((r) => r.share <= 0)) out.push("negative");
  if (rows.some((r) => !Number.isInteger(r.share))) out.push("fraction");
  if (rows.reduce((s, r) => s + r.share, 0) !== 100) out.push("total");
  return out;
}

export function scienceState(l: Lab): ScienceState {
  return (l.science ??= {
    effort: [],
    years: {},
    waiting: {},
    expansions: [],
  });
}

export function maintenanceConfig(l: Lab): MaintenanceConfig {
  return l.science?.maintenance ?? DEFAULT_MAINTENANCE_CONFIG;
}

export function maintenanceStats(l: Lab): MaintenanceMetrics {
  const s = scienceState(l);
  return (s.maintenanceStats ??= {
    uniqueBreakdowns: 0,
    activeDeviceWeeks: 0,
    lostExperimentWeeks: 0,
    repairSpend: 0,
    manualInterventions: 0,
    autoRepairs: 0,
    preventiveServices: 0,
    coalescedNotices: 0,
  });
}

/** Adds researcher-weeks of one running project (each person counted once). */
export function recordEffort(
  l: Lab,
  t: number,
  year: number,
  field: number,
  weeks: number,
) {
  if (!weeks) return;
  const s = scienceState(l);
  const last = s.effort.at(-1);
  if (last && last[0] === t && last[1] === field) last[2] += weeks;
  else s.effort.push([t, field, weeks]);
  const row = (s.years[year] ??= disciplines.map(() => 0));
  row[field] += weeks;
  if (s.effort.length && s.effort[0][0] <= t - KEEP)
    s.effort = s.effort.filter((e) => e[0] > t - KEEP);
}

/** Researcher-weeks by discipline over the trailing window ending at week t. */
export function realized(l: Lab, t: number, window = PLAN_WINDOW) {
  const out = disciplines.map(() => 0);
  for (const [week, field, n] of l.science?.effort ?? [])
    if (week > t - window && week <= t) out[field] += n;
  return out;
}

export type ShareRow = {
  field: number;
  target: number;
  /** Realized share of researcher-weeks in the window, 0–1. */
  share: number;
  weeks: number;
  /** Target weeks minus realized weeks: positive when the field is behind. */
  gap: number;
  waitingSince?: number;
};

/**
 * Plan fields ordered by how far behind they are (B2 decision step 2): largest
 * gap first, then the larger target, then the longest wait, then the fixed
 * registry order. Past periods are never carried as debt: the window is fixed.
 */
export function deficits(l: Lab, t: number, plan: SciencePlan): ShareRow[] {
  const shares = plan.shares ?? [];
  const done = realized(l, t);
  const total = done.reduce((a, b) => a + b, 0);
  const waiting = l.science?.waiting ?? {};
  return shares
    .map(([field, pct]) => ({
      field,
      target: pct / 100,
      share: total ? done[field] / total : 0,
      weeks: done[field],
      gap: (pct / 100) * total - done[field],
      waitingSince: waiting[field],
    }))
    .sort(
      (a, b) =>
        b.gap - a.gap ||
        b.target - a.target ||
        (a.waitingSince ?? Infinity) - (b.waitingSince ?? Infinity) ||
        a.field - b.field,
    );
}

// ---------- B5: Institutional Scientific Identity ----------

const KIND_SUFFIX: Record<IdentityKind, [string, string]> = {
  0: ["Laboratuvarı", "Laboratory"],
  1: ["Enstitüsü", "Institute"],
  2: ["Araştırma Merkezi", "Research Centre"],
  3: ["Uluslararası Enstitüsü", "International Institute"],
};

/** Dynamically composes a bilingual institutional title from earned campus kind & leading fields. */
export function composeIdentityTitle(
  leadingFields: number[],
  kind: IdentityKind,
): string {
  const trNames = leadingFields
    .slice(0, 2)
    .map((f) => (fieldNames[disciplines[f]] ?? disciplines[f]).split("|")[0]);
  const enNames = leadingFields
    .slice(0, 2)
    .map((f) => (fieldNames[disciplines[f]] ?? disciplines[f]).split("|")[1] ?? disciplines[f]);
  const [trKind, enKind] = KIND_SUFFIX[kind];
  const trField = trNames.length === 2 ? `${trNames[0]} ve ${trNames[1]}` : trNames[0] ?? "Bilim";
  const enField = enNames.length === 2 ? `${enNames[0]} and ${enNames[1]}` : enNames[0] ?? "Science";
  if (kind === 3) {
    return `Uluslararası ${trField} Enstitüsü|International ${enField} Institute`;
  }
  return `${trField} ${trKind}|${enField} ${enKind}`;
}

/**
 * Determines the highest earned institution kind from real campus level and
 * international partnerships (never exceeds actual campus stage).
 */
export function earnedIdentityKind(l: Lab): IdentityKind {
  const level = l.institute.level;
  const activePartners = l.institute.partners.filter((n) => n > 0).length;
  if (level >= 3 && activePartners >= 2 && l.rep >= 20) return 3;
  if (level >= 3) return 2;
  if (level >= 2) return 1;
  return 0;
}

/**
 * Annual scientific identity evaluation (B5).
 * Uses trailing 5 years of researcher-weeks, publications, active lab rooms,
 * and permanent staff specialties. Proposes a new title ONLY when a new
 * leading discipline remains dominant for 2 consecutive annual assessments.
 */
export function evaluateIdentity(
  l: Lab,
  papers: Paper[],
  t: number,
  year: number,
): IdentityRecord | undefined {
  const s = scienceState(l);
  if (s.lastIdentityYear === year) return undefined;
  s.lastIdentityYear = year;

  // Compute 5-year composite score per discipline
  const scores = disciplines.map(() => 0);
  for (let y = year - 4; y <= year; y++) {
    const row = s.years[y];
    if (row) row.forEach((n, f) => (scores[f] += n));
  }
  // Recent 5-year publications (weight 15 researcher-weeks per paper)
  for (const p of papers) {
    if (p.a === l.id && p.t > t - 260 && p.t <= t) {
      const f = fieldOf(p.q, true);
      if (f >= 0) scores[f] += 15;
    }
  }
  // Active discipline lab rooms (weight 12 each)
  for (const room of l.institution?.rooms ?? []) {
    if (room.field !== undefined && room.convertingUntil === undefined) {
      scores[room.field] += 12;
    }
  }
  // Current staff specialists (weight 10 each, never enough alone without work)
  const workTotal = scores.reduce((a, x) => a + x, 0);
  if (workTotal < 25) return undefined;
  for (const slot of l.staff) {
    const person = member(l.institute, slot);
    disciplines.forEach((_, f) => {
      if (matchesField(person, f) && scores[f] > 0) scores[f] += 10;
    });
  }

  const ranked = scores
    .map((score, f) => ({ f, score }))
    .filter((x) => x.score > 0)
    .sort((a, z) => z.score - a.score || a.f - z.f);
  if (!ranked.length) return undefined;

  const leader = ranked[0].f;
  const second =
    ranked[1] && ranked[1].score >= ranked[0].score * 0.45 ? ranked[1].f : undefined;
  const leadingFields = second !== undefined ? [leader, second] : [leader];
  const kind = earnedIdentityKind(l);

  // Track 2 consecutive annual assessments of the same leading discipline
  const [prevLeader, prevStreak] = s.dominantStreak ?? [-1, 0];
  const nextStreak = prevLeader === leader ? prevStreak + 1 : 1;
  s.dominantStreak = [leader, nextStreak];

  if (nextStreak < 2) return undefined;

  const founding = l.openFields?.[0] ?? 0;
  const history = (s.identity ??= []);
  const latest = history.at(-1);
  // Don't re-propose if identical fields & kind were already proposed/accepted/declined
  const sameAsLatest =
    latest &&
    latest.kind === kind &&
    latest.fields.length === leadingFields.length &&
    latest.fields.every((f, i) => f === leadingFields[i]);
  if (sameAsLatest) return undefined;

  // Avoid proposing the initial founding laboratory title at level 0
  if (history.length === 0 && kind === 0 && leadingFields.length === 1 && leadingFields[0] === founding) {
    return undefined;
  }

  // Only one pending proposal at a time
  if (history.some((rec) => rec.status === "proposed")) return undefined;

  const record: IdentityRecord = {
    year,
    fields: leadingFields,
    kind,
    title: composeIdentityTitle(leadingFields, kind),
    status: "proposed",
  };
  history.push(record);
  return record;
}

/**
 * Validates replayable `science` command (B1, B5, B7):
 * - m = 0: set/clear target discipline intent (d = discipline index or -1)
 * - m = 1: respond to latest proposed scientific identity (i = 1 accept | 0 decline)
 * - m = 2: configure B7 maintenance settings (y = bitmask 0..7)
 */
export function scienceCommandValid(l: Lab, campaign: boolean | undefined, c: { m?: number; d?: number; i?: number; y?: number }): boolean {
  if (!campaign || l.id !== 0 || !Number.isInteger(c.m)) return false;
  switch (c.m) {
    case 0:
      return Number.isInteger(c.d) && c.d! >= -1 && c.d! < disciplines.length;
    case 1:
      return (
        (c.i === 0 || c.i === 1) &&
        !!l.science?.identity?.some((r) => r.status === "proposed")
      );
    case 2:
      return Number.isInteger(c.y) && c.y! >= 0 && c.y! <= 7;
    default:
      return false;
  }
}

export function scienceCommandAction(
  l: Lab,
  year: number,
  c: { m?: number; d?: number; i?: number; y?: number },
) {
  const s = scienceState(l);
  switch (c.m) {
    case 0:
      if (c.d === -1) delete s.intent;
      else s.intent = c.d;
      break;
    case 1: {
      const pending = s.identity?.find((r) => r.status === "proposed");
      if (!pending) return;
      pending.status = c.i === 1 ? "accepted" : "declined";
      pending.decidedYear = year;
      if (c.i === 1) {
        s.activeTitle = pending.title;
      }
      break;
    }
    case 2:
      s.maintenance = decodeMaintenanceConfig(c.y!);
      break;
  }
}

/** Suppress unused import check for b if needed. */
export const MIN_IDENTITY_REP = b.pre;
