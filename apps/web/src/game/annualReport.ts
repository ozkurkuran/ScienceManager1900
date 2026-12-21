/**
 * Pure presentation model for the Annual Science Report (Yıllık bilim raporu).
 * Reads only the player-knowledge projection (`View`) and legal actions (`Command[]`).
 * Never mutates world state, never consumes RNG, and reconciles every ledger entry
 * and publication to a single calendar year.
 */
import { b } from "../../../../packages/content";
import type { Command, Exchange, Paper, Prize } from "../../../../packages/contracts";
import {
  budgetPreview,
  literatureLag,
  reviewCriteria,
  yearAt,
  yearEnd,
  type View,
} from "../../../../packages/engine";
import { rankOffers } from "./advice";
import { paperKey } from "./citationIndex";
import { labName, personName } from "./identity";

export type YearBounds = {
  year: number;
  start: number;
  fullEnd: number;
  end: number;
  partial: boolean;
  isArchive: boolean;
  isClosing: boolean;
};

/** Exact inclusive week bounds `[start, end]` for `year`, capped at `currentWeek`. */
export function yearWeekBounds(
  year: number,
  currentWeek: number,
  over = false,
): YearBounds {
  const start = year <= 1900 ? 0 : yearEnd(year - 1) + 1;
  const fullEnd = yearEnd(year);
  const end = Math.min(fullEnd, currentWeek);
  const currentYear = yearAt(currentWeek);
  return {
    year,
    start,
    fullEnd,
    end,
    partial: end < fullEnd,
    isArchive: year < currentYear,
    isClosing: over && year === currentYear,
  };
}

/** Week when `paper` became known to `v.lab`. Own and open-access papers are known immediately. */
export function paperKnownWeek(
  v: Pick<View, "lab" | "edition">,
  paper: Paper,
): number {
  if (paper.a === v.lab.id || paper.openAccess) return paper.t;
  return paper.t + literatureLag(v.edition === 2, yearAt(paper.t));
}

export type ExternalVerification = {
  verifyingPaper: Paper;
  targetPaper: Paper;
  knownWeek: number;
  /** True when our verified paper was published in an earlier calendar year. */
  priorYear: boolean;
};

export type AnnualFinance = {
  opening: number;
  inflows: number;
  outflows: number;
  net: number;
  closing: number;
  recurringIn: number;
  oneOffIn: number;
  debtIn: number;
  recurringOut: number;
  oneOffOut: number;
  debtOut: number;
  byKind: { kind: string; total: number }[];
};

export type AnnualHighlight =
  | { kind: "none" }
  | { kind: "prize"; prize: Prize; link: string }
  | { kind: "external_verification"; item: ExternalVerification; link: string }
  | { kind: "own_verification"; paper: Paper; link: string }
  | { kind: "new_finding"; paper: Paper; link: string }
  | { kind: "rival_paper"; paper: Paper; link: string };

export type AnnualRisk =
  | null
  | { kind: "shortfall"; week: number; link: string }
  | { kind: "broken_device"; count: number; link: string }
  | { kind: "revision"; q: number; link: string };

export type NextDecision = {
  kind: "shortfall" | "revision" | "submit_ready" | "broken_device" | "next_offer";
  link: string;
  week?: number;
  q?: number;
  count?: number;
};

export type YearMetrics = {
  year: number;
  ownPapers: number;
  newFindings: number;
  independentVerifications: number;
  citationsReceived: number;
  netCash: number;
  closingCash: number;
};

export type AnnualReport = {
  bounds: YearBounds;
  availableYears: number[];
  highlight: AnnualHighlight;
  risk: AnnualRisk;
  science: {
    ownPapers: Paper[];
    newFindings: Paper[];
    inconclusive: Paper[];
    ownVerifications: Paper[];
    externalVerifications: ExternalVerification[];
    citationsReceived: {
      total: number;
      independent: number;
      self: number;
      papers: Paper[];
    };
  };
  people: {
    hires: number;
    retirements: number;
    trainings: number;
    exchanges: Exchange[];
    prizes: (Prize & { authorName?: string; labName: string })[];
    rivalPapers: Paper[];
  };
  finance: AnnualFinance;
  previousYear: YearMetrics | null;
  nextDecisions: NextDecision[];
};

const RECURRING_IN = new Set(["stipend"]);
const DEBT_IN = new Set(["debt", "loan"]);
const RECURRING_OUT = new Set(["overhead", "upkeep", "pay", "run", "coordination"]);
const DEBT_OUT = new Set(["installment", "debt"]);

function computeFinance(v: View, bounds: YearBounds): AnnualFinance {
  const ledger = v.lab.ledger;
  let opening = 0;
  let inflows = 0;
  let outflows = 0;
  let recurringIn = 0;
  let oneOffIn = 0;
  let debtIn = 0;
  let recurringOut = 0;
  let oneOffOut = 0;
  let debtOut = 0;
  const kindTotals = new Map<string, number>();

  for (const [week, kind, amount] of ledger) {
    if (bounds.year === 1900 && week === 0 && kind === "opening") {
      opening += amount;
      continue;
    }
    if (week < bounds.start) {
      opening += amount;
      continue;
    }
    if (week > bounds.end) continue;

    kindTotals.set(kind, (kindTotals.get(kind) ?? 0) + amount);
    if (amount >= 0) {
      inflows += amount;
      if (RECURRING_IN.has(kind)) recurringIn += amount;
      else if (DEBT_IN.has(kind)) debtIn += amount;
      else oneOffIn += amount;
    } else {
      const cost = -amount;
      outflows += cost;
      if (RECURRING_OUT.has(kind)) recurringOut += cost;
      else if (DEBT_OUT.has(kind)) debtOut += cost;
      else oneOffOut += cost;
    }
  }

  const net = inflows - outflows;
  const closing = opening + net;
  const byKind = [...kindTotals.entries()]
    .map(([kind, total]) => ({ kind, total }))
    .sort((a, z) => Math.abs(z.total) - Math.abs(a.total) || a.kind.localeCompare(z.kind));

  return {
    opening,
    inflows,
    outflows,
    net,
    closing,
    recurringIn,
    oneOffIn,
    debtIn,
    recurringOut,
    oneOffOut,
    debtOut,
    byKind,
  };
}

function computeScienceAndPeople(v: View, bounds: YearBounds) {
  const selfId = v.lab.id;
  const selfPrefix = selfId + "/";

  // Map our own papers by key for cross-year verification lookup.
  const ownByKey = new Map<string, Paper>();
  for (const p of v.papers) {
    if (p.a === selfId) ownByKey.set(paperKey(p), p);
  }

  // Own papers belong strictly to their publication year (`yearAt(p.t)`).
  const ownPapers = v.papers
    .filter((p) => p.a === selfId && yearAt(p.t) === bounds.year)
    .sort((a, z) => a.t - z.t || a.q - z.q);

  const newFindings = ownPapers.filter((p) => p.p >= b.pre);
  const inconclusive = ownPapers.filter((p) => p.p < b.pre);
  const ownVerifications = ownPapers.filter((p) => p.verification);

  // Rival papers visible to the institute by the end of `bounds.year`,
  // assigned to the single year in which they reached the institute (`yearAt(knownWeek)`).
  const rivalPapers: Paper[] = [];
  const externalVerifications: ExternalVerification[] = [];
  const citingPapers: Paper[] = [];
  let independentCites = 0;
  let selfCites = 0;

  for (const p of v.papers) {
    const known = paperKnownWeek(v, p);
    if (known > bounds.end) continue;
    const knownYear = yearAt(known);
    if (knownYear !== bounds.year) continue;

    if (p.a !== selfId) {
      rivalPapers.push(p);
    }

    // Citations received by our papers in this year.
    const citesOwn = p.refs.some((ref) => ref.startsWith(selfPrefix));
    if (citesOwn) {
      citingPapers.push(p);
      if (p.a === selfId) selfCites++;
      else independentCites++;
    }

    // Independent verifications by other institutes arriving this year for any of our papers
    // (including papers published in earlier years), without recounting them as new publications.
    if (p.a !== selfId && p.verification) {
      const target = ownByKey.get(selfId + "/" + p.q);
      if (
        target &&
        target.p >= b.pre &&
        p.t > target.t &&
        p.refs.includes(paperKey(target)) &&
        !p.reused?.includes(paperKey(target))
      ) {
        externalVerifications.push({
          verifyingPaper: p,
          targetPaper: target,
          knownWeek: known,
          priorYear: yearAt(target.t) < bounds.year,
        });
      }
    }
  }

  rivalPapers.sort((a, z) => a.t - z.t || a.a - z.a || a.q - z.q);
  externalVerifications.sort((a, z) => a.knownWeek - z.knownWeek);
  citingPapers.sort((a, z) => a.t - z.t || a.a - z.a || a.q - z.q);

  const inRange = (week: number) => week >= bounds.start && week <= bounds.end;

  const hires = v.lab.ledger.filter(
    ([w, kind]) => kind === "hire" && inRange(w),
  ).length;
  const retirements = v.lab.inbox.filter(
    (n) => n.source === selfId && n.kind === "succession" && inRange(n.t),
  ).length;
  const trainings = v.lab.inbox.filter(
    (n) => n.source === selfId && n.kind === "trained" && inRange(n.t),
  ).length;

  const exchanges = (v.lab.institute?.events ?? []).filter(
    (ev) => inRange(ev.sent) || (ev.outcome !== undefined && inRange(ev.due)),
  );

  const prizes = (v.lab.institute?.prizes ?? [])
    .filter((pr) => pr.year === bounds.year)
    .map((pr) => ({
      ...pr,
      labName: labName(v, pr.lab),
      authorName:
        pr.author !== undefined ? personName(v, pr.author) : undefined,
    }));

  return {
    science: {
      ownPapers,
      newFindings,
      inconclusive,
      ownVerifications,
      externalVerifications,
      citationsReceived: {
        total: citingPapers.length,
        independent: independentCites,
        self: selfCites,
        papers: citingPapers,
      },
    },
    people: {
      hires,
      retirements,
      trainings,
      exchanges,
      prizes,
      rivalPapers,
    },
  };
}

function yearMetrics(v: View, year: number): YearMetrics {
  const bounds = yearWeekBounds(year, v.t, v.over);
  const { science } = computeScienceAndPeople(v, bounds);
  const finance = computeFinance(v, bounds);
  return {
    year,
    ownPapers: science.ownPapers.length,
    newFindings: science.newFindings.length,
    independentVerifications:
      science.ownVerifications.length + science.externalVerifications.length,
    citationsReceived: science.citationsReceived.total,
    netCash: finance.net,
    closingCash: finance.closing,
  };
}

function computeNextDecisions(
  v: View,
  acts: Command[],
  bounds: YearBounds,
): { risk: AnnualRisk; nextDecisions: NextDecision[] } {
  // Archive years and completed careers are strictly read-only inspection.
  if (bounds.isArchive || v.over) {
    return { risk: null, nextDecisions: [] };
  }

  const decisions: NextDecision[] = [];
  let risk: AnnualRisk = null;

  // Follow Ece's existing priority order:
  // 1. Upcoming cash shortfall (12-week conservative preview)
  const deficit = budgetPreview(v, 12).find((row) => row.cash < 0);
  if (deficit) {
    risk = { kind: "shortfall", week: deficit.t, link: "/finance" };
    decisions.push({ kind: "shortfall", week: deficit.t, link: "/finance" });
  }

  // 2. Project in revision or ready for journal submission
  const revision = v.lab.projects.find((p) => p.status === "revision");
  if (revision) {
    risk ??= {
      kind: "revision",
      q: revision.q,
      link: "/research/" + revision.q,
    };
    decisions.push({
      kind: "revision",
      q: revision.q,
      link: "/research/" + revision.q,
    });
  } else {
    const ready = v.lab.projects.find(
      (p) =>
        p.status === "active" &&
        p.data.length >=
          Math.max(reviewCriteria(v.science, p, 0).target, (p.rejectedAt ?? 0) + 1),
    );
    if (ready) {
      decisions.push({
        kind: "submit_ready",
        q: ready.q,
        link: "/research/" + ready.q,
      });
    }
  }

  // 3. Broken devices
  const broken = v.lab.devices.filter((z) => z.broken).length;
  if (broken > 0) {
    risk ??= { kind: "broken_device", count: broken, link: "/devices/workshop" };
    decisions.push({
      kind: "broken_device",
      count: broken,
      link: "/devices/workshop",
    });
  }

  // 4. Top research offer if we still have fewer than 3 suggestions
  if (decisions.length < 3) {
    const topOffer = rankOffers(v, acts)[0];
    if (topOffer) {
      decisions.push({
        kind: "next_offer",
        q: topOffer.q,
        link: "/research/new/" + topOffer.q,
      });
    }
  }

  return { risk, nextDecisions: decisions.slice(0, 3) };
}

/**
 * Builds the Annual Science Report for `selectedYear` (defaults to the current year).
 */
export function annualReport(
  v: View,
  acts: Command[],
  selectedYear?: number,
): AnnualReport {
  const currentYear = yearAt(v.t);
  const year =
    selectedYear === undefined
      ? currentYear
      : Math.max(1900, Math.min(currentYear, selectedYear));
  const availableYears: number[] = [];
  for (let y = currentYear; y >= 1900; y--) availableYears.push(y);

  const bounds = yearWeekBounds(year, v.t, v.over);
  const { science, people } = computeScienceAndPeople(v, bounds);
  const finance = computeFinance(v, bounds);
  const { risk, nextDecisions } = computeNextDecisions(v, acts, bounds);

  const ownPrize = people.prizes.find((pr) => pr.lab === v.lab.id);
  const highlight: AnnualHighlight = ownPrize
    ? { kind: "prize", prize: ownPrize, link: "/honors" }
    : science.externalVerifications.length
      ? {
          kind: "external_verification",
          item: science.externalVerifications[science.externalVerifications.length - 1],
          link:
            "/literature?paper=" +
            paperKey(
              science.externalVerifications[science.externalVerifications.length - 1]
                .targetPaper,
            ),
        }
      : science.ownVerifications.length
        ? {
            kind: "own_verification",
            paper: science.ownVerifications[science.ownVerifications.length - 1],
            link:
              "/literature?paper=" +
              paperKey(
                science.ownVerifications[science.ownVerifications.length - 1],
              ),
          }
        : science.newFindings.length
          ? {
              kind: "new_finding",
              paper: science.newFindings[science.newFindings.length - 1],
              link:
                "/literature?paper=" +
                paperKey(science.newFindings[science.newFindings.length - 1]),
            }
          : people.rivalPapers.length
            ? {
                kind: "rival_paper",
                paper: people.rivalPapers[people.rivalPapers.length - 1],
                link:
                  "/literature?paper=" +
                  paperKey(people.rivalPapers[people.rivalPapers.length - 1]),
              }
            : { kind: "none" };

  const previousYear = year > 1900 ? yearMetrics(v, year - 1) : null;

  return {
    bounds,
    availableYears,
    highlight,
    risk,
    science,
    people,
    finance,
    previousYear,
    nextDecisions,
  };
}
