/**
 * Pure presentation model for a single paper's evidence and reputation history.
 * Reads only the player-knowledge projection (`View`): never mutates world state,
 * never consumes RNG, and never estimates unrecorded publication-day figures.
 */
import { demo } from "../../../../packages/content";
import type { Paper } from "../../../../packages/contracts";
import {
  archive,
  economy,
  journalPolicy,
  journalPoints,
  reviewWeeks,
  yearAt,
  yearEnd,
  type View,
} from "../../../../packages/engine";
import { paperKey } from "./citationIndex";
import { labName, personName } from "./identity";
import { paperLevel, type EvidenceLevel } from "./selectors";
import { b } from "../../../../packages/content";

export type SubsequentEventKind =
  | "independent_verification"
  | "unlinked_verification"
  | "conflicting_repeat"
  | "reused_study"
  | "independent_citation"
  | "self_citation"
  | "prize";

export type SubsequentEvent = {
  kind: SubsequentEventKind;
  week: number;
  year: number;
  sourceKey?: string;
  sourceLab?: number;
  sourceLabName?: string;
  journal?: string;
  prizeMoney?: number;
  prizeAuthorName?: string;
};

export type ReputationRule =
  | "publication"
  | "verification"
  | "priority"
  | "citation"
  | "data_reuse"
  | "prize"
  | "scientific_support_only";

export type ReputationEvent = {
  week: number;
  year: number;
  rule: ReputationRule;
  labDelta: number;
  /** Author fame delta when known for own papers; null for rivals or lab-only rules. */
  authorDelta: number | null;
  authors: string[];
  sourceKey?: string;
  sourceLabName?: string;
};

export type AssessmentStatus =
  | "untested"
  | "verified"
  | "conflicted"
  | "mixed";

export type PaperHistory = {
  id: string;
  own: boolean;
  publication: {
    week: number;
    year: number;
    journal: string;
    reviewWeeks: number;
    groups: number;
    level: EvidenceLevel;
    /** Recorded measurement count at publication; null when not available in records. */
    readings: number | null;
    /** Shared ("common") readings at publication; null when not available in records. */
    sharedReadings: number | null;
    verification: boolean;
    priority: boolean;
    openAccess: boolean;
    authors: { id: number; name: string }[];
  };
  assessmentStatus: AssessmentStatus;
  subsequent: SubsequentEvent[];
  reputationEvents: ReputationEvent[];
  totals: {
    labRep: number;
    independentVerifications: number;
    conflictingRepeats: number;
    independentCitations: number;
    selfCitations: number;
    reusedStudies: number;
  };
};

const journalLabel = (p: Paper) =>
  archive[p.historic ?? -1]?.label ?? demo.journals[p.j];

/**
 * Builds the chronological evidence and reputation record for `paper` using only
 * information already visible in `v`.
 */
export function paperHistory(v: View, paper: Paper): PaperHistory {
  const id = paperKey(paper);
  const own = paper.a === v.lab.id;
  const pubYear = yearAt(paper.t);

  // Only read measurement counts from our own published project (frozen on publication).
  // Never infer or estimate unrecorded counts for rivals or older saves without project data.
  const publishedProject = own
    ? v.lab.projects.find((p) => p.q === paper.q && p.status === "published")
    : undefined;
  const readings = publishedProject ? publishedProject.data.length : null;
  const sharedReadings = publishedProject
    ? publishedProject.data.filter((x) => x.g === "common").length
    : null;

  const authors =
    own && paper.authors?.length
      ? paper.authors.map((authorId) => ({
          id: authorId,
          name: personName(v, authorId),
        }))
      : [];
  const authorNames = authors.map((a) => a.name);

  const subsequent: SubsequentEvent[] = [];
  const reputationEvents: ReputationEvent[] = [];

  // 1. Publication-day reputation rules (exact existing engine rules).
  const baseJournalPoints = journalPoints(paper.j);
  const historicPrestige =
    paper.historic === undefined ? 0 : journalPolicy(paper.historic).prestige;
  reputationEvents.push({
    week: paper.t,
    year: pubYear,
    rule: "publication",
    labDelta: baseJournalPoints + historicPrestige,
    authorDelta: own ? baseJournalPoints : null,
    authors: authorNames,
  });

  if (paper.verification) {
    reputationEvents.push({
      week: paper.t,
      year: pubYear,
      rule: "verification",
      labDelta: 1,
      authorDelta: own ? 1 : null,
      authors: authorNames,
    });
  }

  if (paper.priority) {
    reputationEvents.push({
      week: paper.t,
      year: pubYear,
      rule: "priority",
      labDelta: economy.priorityRep,
      authorDelta: null,
      authors: [],
    });
  }

  // 2. Subsequent papers in visible library (strictly after publication or citing this paper).
  let independentVerifications = 0;
  let conflictingRepeats = 0;
  let independentCitations = 0;
  let selfCitations = 0;
  let reusedStudies = 0;

  const laterPapers = v.papers
    .filter((other) => paperKey(other) !== id)
    .sort((a, z) => a.t - z.t || a.a - z.a || a.q - z.q);

  for (const other of laterPapers) {
    const cites = other.refs.includes(id);
    const reused = !!other.reused?.includes(id);
    const otherKey = paperKey(other);
    const otherLabName = labName(v, other.a);
    const otherYear = yearAt(other.t);
    const otherJournal = journalLabel(other);

    if (cites) {
      if (other.a === paper.a) {
        selfCitations++;
        subsequent.push({
          kind: "self_citation",
          week: other.t,
          year: otherYear,
          sourceKey: otherKey,
          sourceLab: other.a,
          sourceLabName: otherLabName,
          journal: otherJournal,
        });
      } else if (reused) {
        // Reused data/software does NOT count as an independent verification.
        reusedStudies++;
        subsequent.push({
          kind: "reused_study",
          week: other.t,
          year: otherYear,
          sourceKey: otherKey,
          sourceLab: other.a,
          sourceLabName: otherLabName,
          journal: otherJournal,
        });
      } else if (
        other.q === paper.q &&
        other.t > paper.t &&
        other.verification &&
        paper.p >= b.pre
      ) {
        independentVerifications++;
        independentCitations++;
        subsequent.push({
          kind: "independent_verification",
          week: other.t,
          year: otherYear,
          sourceKey: otherKey,
          sourceLab: other.a,
          sourceLabName: otherLabName,
          journal: otherJournal,
        });
      } else if (
        other.q === paper.q &&
        other.t > paper.t &&
        other.p < b.pre &&
        paper.p >= b.pre
      ) {
        conflictingRepeats++;
        independentCitations++;
        subsequent.push({
          kind: "conflicting_repeat",
          week: other.t,
          year: otherYear,
          sourceKey: otherKey,
          sourceLab: other.a,
          sourceLabName: otherLabName,
          journal: otherJournal,
        });
      } else {
        independentCitations++;
        subsequent.push({
          kind: "independent_citation",
          week: other.t,
          year: otherYear,
          sourceKey: otherKey,
          sourceLab: other.a,
          sourceLabName: otherLabName,
          journal: otherJournal,
        });
      }

      // Citation reputation (exact engine rule: +1 lab rep, +1 author fame if own; +1 extra if reused).
      reputationEvents.push({
        week: other.t,
        year: otherYear,
        rule: "citation",
        labDelta: 1,
        authorDelta: own ? 1 : null,
        authors: authorNames,
        sourceKey: otherKey,
        sourceLabName: otherLabName,
      });
      if (reused) {
        reputationEvents.push({
          week: other.t,
          year: otherYear,
          rule: "data_reuse",
          labDelta: 1,
          authorDelta: null,
          authors: [],
          sourceKey: otherKey,
          sourceLabName: otherLabName,
        });
      }
    } else if (
      other.q === paper.q &&
      other.a !== paper.a &&
      other.t > paper.t &&
      other.verification &&
      paper.p >= b.pre &&
      !reused
    ) {
      // Independent verification on the same question without citing this paper directly:
      // still part of scientific history even though it adds 0 reputation.
      independentVerifications++;
      subsequent.push({
        kind: "unlinked_verification",
        week: other.t,
        year: otherYear,
        sourceKey: otherKey,
        sourceLab: other.a,
        sourceLabName: otherLabName,
        journal: otherJournal,
      });
      reputationEvents.push({
        week: other.t,
        year: otherYear,
        rule: "scientific_support_only",
        labDelta: 0,
        authorDelta: own ? 0 : null,
        authors: [],
        sourceKey: otherKey,
        sourceLabName: otherLabName,
      });
    }
  }

  // 3. Prizes recorded for this institute and question.
  const prizes = (v.lab.institute?.prizes ?? [])
    .filter((pr) => pr.lab === paper.a && pr.q === paper.q)
    .sort((a, z) => a.year - z.year || a.kind - z.kind);

  for (const pr of prizes) {
    const prizeWeek = yearEnd(pr.year);
    const prizeAuthorName =
      pr.author !== undefined ? personName(v, pr.author) : undefined;
    subsequent.push({
      kind: "prize",
      week: prizeWeek,
      year: pr.year,
      prizeMoney: pr.money,
      prizeAuthorName,
    });
    reputationEvents.push({
      week: prizeWeek,
      year: pr.year,
      rule: "prize",
      labDelta: 3,
      authorDelta: pr.author !== undefined ? 6 : null,
      authors: prizeAuthorName ? [prizeAuthorName] : [],
    });
  }

  subsequent.sort(
    (a, z) =>
      a.week - z.week ||
      (a.sourceKey ?? "").localeCompare(z.sourceKey ?? "") ||
      a.kind.localeCompare(z.kind),
  );
  reputationEvents.sort((a, z) => a.week - z.week);

  const assessmentStatus: AssessmentStatus =
    independentVerifications > 0 && conflictingRepeats > 0
      ? "mixed"
      : independentVerifications > 0
        ? "verified"
        : conflictingRepeats > 0
          ? "conflicted"
          : "untested";

  const labRep = reputationEvents.reduce((sum, ev) => sum + ev.labDelta, 0);

  return {
    id,
    own,
    publication: {
      week: paper.t,
      year: pubYear,
      journal: journalLabel(paper),
      reviewWeeks: reviewWeeks(paper.j, v.edition === 2, pubYear),
      groups: paper.groups,
      level: paperLevel(paper),
      readings,
      sharedReadings,
      verification: paper.verification,
      priority: !!paper.priority,
      openAccess: !!paper.openAccess,
      authors,
    },
    assessmentStatus,
    subsequent,
    reputationEvents,
    totals: {
      labRep,
      independentVerifications,
      conflictingRepeats,
      independentCitations,
      selfCitations,
      reusedStudies,
    },
  };
}

export type YearlyImpactRow = {
  year: number;
  independentCitations: number;
  independentVerifications: number;
  selfCitations: number;
  reusedStudies: number;
};

export type LongTermImpact = {
  byYear: YearlyImpactRow[];
  /** Own papers whose latest independent citation/verification arrived in a later calendar year. */
  delayedPapers: {
    key: string;
    q: number;
    publishedYear: number;
    latestIndependentYear: number;
    spanYears: number;
    independentCitations: number;
    independentVerifications: number;
  }[];
};

/**
 * Computes the year-by-year distribution of visible independent citations,
 * independent verifications, self-citations, and data reuse for the player's papers
 * without introducing any unvalidated extra reputation formula.
 */
export function longTermImpact(v: View): LongTermImpact {
  const selfId = v.lab.id;
  const ownPapers = v.papers.filter((p) => p.a === selfId);
  const yearMap = new Map<number, YearlyImpactRow>();
  const ensure = (year: number): YearlyImpactRow => {
    let row = yearMap.get(year);
    if (!row) {
      row = {
        year,
        independentCitations: 0,
        independentVerifications: 0,
        selfCitations: 0,
        reusedStudies: 0,
      };
      yearMap.set(year, row);
    }
    return row;
  };

  const delayedPapers: LongTermImpact["delayedPapers"] = [];

  for (const paper of ownPapers) {
    const h = paperHistory(v, paper);
    let latestIndYear = h.publication.year;
    for (const ev of h.subsequent) {
      const row = ensure(ev.year);
      if (ev.kind === "independent_verification" || ev.kind === "unlinked_verification") {
        row.independentVerifications++;
        if (ev.kind === "independent_verification") row.independentCitations++;
        if (ev.year > latestIndYear) latestIndYear = ev.year;
      } else if (ev.kind === "independent_citation" || ev.kind === "conflicting_repeat") {
        row.independentCitations++;
        if (ev.year > latestIndYear) latestIndYear = ev.year;
      } else if (ev.kind === "self_citation") {
        row.selfCitations++;
      } else if (ev.kind === "reused_study") {
        row.reusedStudies++;
      }
    }
    if (latestIndYear > h.publication.year) {
      delayedPapers.push({
        key: h.id,
        q: paper.q,
        publishedYear: h.publication.year,
        latestIndependentYear: latestIndYear,
        spanYears: latestIndYear - h.publication.year,
        independentCitations: h.totals.independentCitations,
        independentVerifications: h.totals.independentVerifications,
      });
    }
  }

  return {
    byYear: [...yearMap.values()].sort((a, z) => z.year - a.year),
    delayedPapers: delayedPapers.sort(
      (a, z) => z.spanYears - a.spanYears || z.independentCitations - a.independentCitations,
    ),
  };
}
