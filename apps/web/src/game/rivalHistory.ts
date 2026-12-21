/**
 * Pure presentation model for Observable Rival History (Görünür rakip geçmişi).
 * Strictly respects fog of war: only uses public papers, received notices,
 * public observation records, and recorded exchanges/prizes in `View`.
 * Explicitly separates direct citations from temporal same-topic sequences.
 */
import { b, pilot } from "../../../../packages/content";
import type { Exchange, Paper, Prize } from "../../../../packages/contracts";
import { yearAt, type View } from "../../../../packages/engine";
import { paperKnownWeek } from "./annualReport";
import { paperKey } from "./citationIndex";

export type RivalPlayerRelation =
  | "independent_verification"
  | "conflicting_repeat"
  | "direct_citation"
  | "subsequent_same_topic"
  | "unrelated";

export type RivalPaperTrace = {
  paper: Paper;
  key: string;
  noticeWeek: number | null;
  publishedWeek: number;
  knownWeek: number;
  firstObservationWeek: number | null;
  relationToPlayer: RivalPlayerRelation;
  /** Player paper key when directly cited or on the same topic. */
  relatedPlayerKey: string | null;
};

export type FieldShiftWindow = {
  fromYear: number;
  toYear: number;
  fields: { code: string; count: number }[];
};

export type RivalHistory = {
  rivalId: number;
  traces: RivalPaperTrace[];
  directCitationsOfPlayer: RivalPaperTrace[];
  independentVerificationsOfPlayer: RivalPaperTrace[];
  conflictingRepeatsOfPlayer: RivalPaperTrace[];
  /** Papers published after player's paper on the same question WITHOUT a direct citation. */
  subsequentSameTopicWithoutCitation: RivalPaperTrace[];
  fieldShifts: FieldShiftWindow[];
  interlabComparisons: number;
  exchanges: Exchange[];
  prizes: Prize[];
};

/**
 * Builds the observable history of rival institute `rivalId` from `v`.
 * Never inspects private rival state and never attributes causation without a direct citation.
 */
export function rivalHistory(v: View, rivalId: number): RivalHistory {
  const selfId = v.lab.id;
  const selfPrefix = selfId + "/";

  const ownByTopic = new Map<number, Paper>();
  for (const p of v.papers) {
    if (p.a === selfId) {
      const existing = ownByTopic.get(p.q);
      if (!existing || p.t < existing.t) ownByTopic.set(p.q, p);
    }
  }

  const rivalPapers = v.papers
    .filter((p) => p.a === rivalId)
    .sort((a, z) => a.t - z.t || a.q - z.q);

  const traces: RivalPaperTrace[] = rivalPapers.map((p) => {
    const key = paperKey(p);
    const notices = v.lab.inbox
      .filter((n) => n.source === rivalId && n.kind === "notice" && n.q === p.q)
      .map((n) => n.t);
    const noticeWeek = notices.length ? Math.min(...notices) : null;
    const knownWeek = paperKnownWeek(v, p);
    const firstObservationWeek =
      v.observations.find((o) => o.a === rivalId && o.q === p.q)?.t ?? null;

    const ownOnTopic = ownByTopic.get(p.q);
    const ownTopicKey = ownOnTopic ? paperKey(ownOnTopic) : null;
    const citedOwnKeys = p.refs.filter((ref) => ref.startsWith(selfPrefix));

    let relationToPlayer: RivalPlayerRelation = "unrelated";
    let relatedPlayerKey: string | null = null;

    if (
      ownOnTopic &&
      ownTopicKey &&
      p.refs.includes(ownTopicKey) &&
      p.t > ownOnTopic.t &&
      ownOnTopic.p >= b.pre &&
      p.verification &&
      !p.reused?.includes(ownTopicKey)
    ) {
      relationToPlayer = "independent_verification";
      relatedPlayerKey = ownTopicKey;
    } else if (
      ownOnTopic &&
      ownTopicKey &&
      p.refs.includes(ownTopicKey) &&
      p.t > ownOnTopic.t &&
      ownOnTopic.p >= b.pre &&
      p.p < b.pre
    ) {
      relationToPlayer = "conflicting_repeat";
      relatedPlayerKey = ownTopicKey;
    } else if (citedOwnKeys.length > 0) {
      relationToPlayer = "direct_citation";
      relatedPlayerKey = citedOwnKeys[0];
    } else if (ownOnTopic && ownTopicKey && p.t > ownOnTopic.t) {
      // Temporal sequence on the same topic WITHOUT a direct citation record.
      relationToPlayer = "subsequent_same_topic";
      relatedPlayerKey = ownTopicKey;
    }

    return {
      paper: p,
      key,
      noticeWeek,
      publishedWeek: p.t,
      knownWeek,
      firstObservationWeek,
      relationToPlayer,
      relatedPlayerKey,
    };
  });

  const independentVerificationsOfPlayer = traces.filter(
    (t) => t.relationToPlayer === "independent_verification",
  );
  const conflictingRepeatsOfPlayer = traces.filter(
    (t) => t.relationToPlayer === "conflicting_repeat",
  );
  const directCitationsOfPlayer = traces.filter(
    (t) =>
      t.relationToPlayer === "independent_verification" ||
      t.relationToPlayer === "conflicting_repeat" ||
      t.relationToPlayer === "direct_citation",
  );
  const subsequentSameTopicWithoutCitation = traces.filter(
    (t) => t.relationToPlayer === "subsequent_same_topic",
  );

  // Group visible field activity into 4-year windows to show field shifts over time.
  const windowMap = new Map<number, Map<string, number>>();
  if (v.science) {
    for (const p of rivalPapers) {
      const y = yearAt(p.t);
      const bucket = Math.floor((y - 1900) / 4);
      const code = pilot[p.q]?.key.slice(0, 3) ?? "GEN";
      let counts = windowMap.get(bucket);
      if (!counts) {
        counts = new Map();
        windowMap.set(bucket, counts);
      }
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
  }
  const fieldShifts: FieldShiftWindow[] = [...windowMap.entries()]
    .sort((a, z) => a[0] - z[0])
    .map(([bucket, counts]) => ({
      fromYear: 1900 + bucket * 4,
      toYear: 1900 + bucket * 4 + 3,
      fields: [...counts.entries()]
        .map(([code, count]) => ({ code, count }))
        .sort((a, z) => z.count - a.count || a.code.localeCompare(z.code)),
    }));

  const interlabComparisons = v.lab.devices.filter(
    (z) => z.compared === rivalId,
  ).length;
  const exchanges = (v.lab.institute?.events ?? []).filter(
    (ev) => ev.host === rivalId,
  );
  const prizes = (v.lab.institute?.prizes ?? []).filter(
    (pr) => pr.lab === rivalId,
  );

  return {
    rivalId,
    traces,
    directCitationsOfPlayer,
    independentVerificationsOfPlayer,
    conflictingRepeatsOfPlayer,
    subsequentSameTopicWithoutCitation,
    fieldShifts,
    interlabComparisons,
    exchanges,
    prizes,
  };
}
