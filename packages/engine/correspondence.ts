/**
 * Scientific correspondence over conflicting published findings (Phase C · Section 6).
 * Pure detection + replayable `correspond` command.
 * Guarantees:
 * - At most one open correspondence per pair of visible papers (`ownKey|rivalKey`).
 * - Reused data never triggers an independent dispute.
 * - Responses are accepted through the end of `dueWeek` (`t <= dueWeek`); expiry only after `t > dueWeek`.
 * - Invalidated options (e.g. broken device on response week) are disabled and deduct 0 cash.
 */
import { b, pilot, topics } from "../content";
import type { Command, Lab, Paper } from "../contracts";
import { yearAt } from "./career";
import { fits } from "./edition";
import { literatureLag } from "./society";
import type { View } from "./index";

export const CORRESPONDENCE_CHOICES = [
  "share_data",
  "propose_joint",
  "reexamine",
  "defer",
] as const;
export type CorrespondenceChoice = (typeof CORRESPONDENCE_CHOICES)[number];

export type CorrespondenceOutcome =
  | "open"
  | "resolved"
  | "dispute_continues"
  | "insufficient_evidence";

export type CorrespondenceRecord = {
  id: string;
  q: number;
  ownKey: string;
  rivalKey: string;
  rivalLab: number;
  openedWeek: number;
  /** Inclusive deadline week: responses are accepted while `t <= dueWeek`. */
  dueWeek: number;
  snapshot: {
    ownGroups: number;
    rivalGroups: number;
    ownSupport: boolean;
    rivalSupport: boolean;
    reusedData: boolean;
  };
  decision?: {
    choice: CorrespondenceChoice;
    week: number;
    cost: number;
    expired?: true;
  };
};

export type CorrespondenceOption = {
  choice: CorrespondenceChoice;
  index: number;
  available: boolean;
  cost: number;
  /** Reason the option is unavailable (empty when available). */
  blockedReason?: string;
};

export type CorrespondenceItem = {
  record: CorrespondenceRecord;
  ownPaper: Paper;
  rivalPaper: Paper;
  expired: boolean;
  outcome: CorrespondenceOutcome;
  resolutionPaperKey?: string;
  options: CorrespondenceOption[];
};

export const JOINT_PROPOSAL_COST = 600;

const pKey = (p: Pick<Paper, "a" | "q">) => p.a + "/" + p.q;

/** Communication window scales with the era's literature tempo (minimum 4 weeks). */
export function correspondenceWindow(edition2: boolean, week: number): number {
  return Math.max(4, literatureLag(edition2, yearAt(week)) * 2);
}

/** True when two visible papers on the same topic have conflicting support without data reuse. */
export function isIndependentConflict(own: Paper, rival: Paper): boolean {
  if (own.q !== rival.q || own.a === rival.a) return false;
  const ownKey = pKey(own);
  const rivalKey = pKey(rival);
  if (rival.reused?.includes(ownKey) || own.reused?.includes(rivalKey)) {
    return false;
  }
  const ownPos = own.p >= b.pre;
  const rivalPos = rival.p >= b.pre;
  return ownPos !== rivalPos;
}

function hasWorkingDeviceFor(v: Pick<View, "lab" | "science">, q: number): boolean {
  const mode = topics(v.science)[q]?.mode;
  if (mode === 2) return true; // device-free analysis
  const field = v.science ? (pilot[q]?.key?.slice(0, 3) ?? "") : "";
  return v.lab.devices.some(
    (z) =>
      !z.broken &&
      (fits(z.model, mode, field, 0, q) || fits(z.model, mode, field, 1, q)),
  );
}

/** Evaluates all four response options against live state at week `v.t`. */
export function evaluateOptions(
  v: Pick<View, "lab" | "t" | "science">,
  record: CorrespondenceRecord,
): CorrespondenceOption[] {
  const decided = !!record.decision;
  const pastDue = v.t > record.dueWeek;
  const closedReason = decided
    ? "Yanıt zaten kaydedildi|Response already recorded"
    : pastDue
      ? "Yanıt süresi doldu|Response deadline passed"
      : undefined;

  const canJoint = !closedReason && v.lab.cash >= JOINT_PROPOSAL_COST;
  const workingDevice = hasWorkingDeviceFor(v, record.q);
  const canReexamine = !closedReason && workingDevice;

  return [
    {
      choice: "share_data",
      index: 0,
      available: !closedReason,
      cost: 0,
      ...(closedReason ? { blockedReason: closedReason } : {}),
    },
    {
      choice: "propose_joint",
      index: 1,
      available: canJoint,
      cost: JOINT_PROPOSAL_COST,
      ...(!canJoint
        ? {
            blockedReason:
              closedReason ??
              "Ortak çalışma yazışması için yeterli nakit yok|Insufficient cash for joint study proposal",
          }
        : {}),
    },
    {
      choice: "reexamine",
      index: 2,
      available: canReexamine,
      cost: 0,
      ...(!canReexamine
        ? {
            blockedReason:
              closedReason ??
              "Uygun çalışır cihaz yok veya cihaz arızalı|No suitable working device (or device is broken)",
          }
        : {}),
    },
    {
      choice: "defer",
      index: 3,
      available: !closedReason,
      cost: 0,
      ...(closedReason ? { blockedReason: closedReason } : {}),
    },
  ];
}

/**
 * Detects all visible scientific disputes for `v.lab` and merges them with any
 * recorded correspondence decisions, guaranteeing at most one record per paper pair.
 */
export function scientificCorrespondences(
  v: Pick<View, "lab" | "papers" | "t" | "edition" | "science" | "campaign">,
): CorrespondenceItem[] {
  if (!v.campaign) return [];
  const selfId = v.lab.id;
  const savedById = new Map<string, CorrespondenceRecord>();
  for (const rec of v.lab.correspondence ?? []) savedById.set(rec.id, rec);

  const ownPapers = v.papers.filter((p) => p.a === selfId);
  const rivalPapers = v.papers.filter((p) => p.a !== selfId);
  const items: CorrespondenceItem[] = [];
  const seen = new Set<string>();

  for (const own of ownPapers) {
    const ownKey = pKey(own);
    for (const rival of rivalPapers) {
      if (!isIndependentConflict(own, rival)) continue;
      const rivalKey = pKey(rival);
      const id = ownKey + "|" + rivalKey;
      if (seen.has(id)) continue;
      seen.add(id);

      const rivalKnown =
        rival.openAccess
          ? rival.t
          : rival.t + literatureLag(v.edition === 2, yearAt(rival.t));
      const openedWeek = Math.max(own.t, rivalKnown);
      const dueWeek =
        openedWeek + correspondenceWindow(v.edition === 2, openedWeek);

      const record: CorrespondenceRecord = savedById.get(id) ?? {
        id,
        q: own.q,
        ownKey,
        rivalKey,
        rivalLab: rival.a,
        openedWeek,
        dueWeek,
        snapshot: {
          ownGroups: own.groups,
          rivalGroups: rival.groups,
          ownSupport: own.p >= b.pre,
          rivalSupport: rival.p >= b.pre,
          reusedData: false,
        },
      };

      // Final-day rule: accepted while `t <= dueWeek`; expired strictly when `t > dueWeek` with no decision.
      const expired = !record.decision && v.t > record.dueWeek;

      // Check subsequent independent papers on the same topic for resolution.
      const laterIndependent = v.papers
        .filter((other) => {
          const ok = pKey(other);
          return (
            other.q === own.q &&
            other.t > record.openedWeek &&
            ok !== ownKey &&
            ok !== rivalKey &&
            !other.reused?.includes(ownKey) &&
            !other.reused?.includes(rivalKey)
          );
        })
        .sort((a, z) => z.t - a.t)[0];

      let outcome: CorrespondenceOutcome = "open";
      let resolutionPaperKey: string | undefined;
      if (laterIndependent) {
        resolutionPaperKey = pKey(laterIndependent);
        outcome = laterIndependent.verification
          ? "resolved"
          : laterIndependent.p < b.pre
            ? "dispute_continues"
            : "insufficient_evidence";
      } else if (record.decision || expired) {
        outcome = "insufficient_evidence";
      }

      items.push({
        record,
        ownPaper: own,
        rivalPaper: rival,
        expired,
        outcome,
        resolutionPaperKey,
        options: evaluateOptions(v, record),
      });
    }
  }

  return items.sort(
    (a, z) =>
      z.record.openedWeek - a.record.openedWeek ||
      a.record.id.localeCompare(z.record.id),
  );
}

/** Validates a `correspond` command: `{ type: "correspond", q, i: rivalLab, m: choiceIndex }`. */
export function correspondenceValid(v: View, c: Command): boolean {
  if (
    !v.campaign ||
    v.lab.id !== 0 ||
    Object.keys(c).length !== 4 ||
    !Number.isInteger(c.q) ||
    !Number.isInteger(c.i) ||
    !Number.isInteger(c.m) ||
    c.m! < 0 ||
    c.m! >= CORRESPONDENCE_CHOICES.length
  ) {
    return false;
  }
  const item = scientificCorrespondences(v).find(
    (x) => x.record.q === c.q && x.record.rivalLab === c.i,
  );
  if (!item || item.record.decision || item.expired) return false;
  const opt = item.options[c.m!];
  return !!opt && opt.available;
}

/** Applies a validated `correspond` command. Records decision once; never double-executes. */
export function correspondenceAction(
  v: View,
  l: Lab,
  c: Command,
  book: (kind: string, amount: number) => void,
) {
  const item = scientificCorrespondences(v).find(
    (x) => x.record.q === c.q && x.record.rivalLab === c.i,
  );
  if (!item || item.record.decision) return;
  const opt = item.options[c.m!];
  if (!opt || !opt.available) return;

  if (opt.cost > 0) book("write", -opt.cost);
  const stored: CorrespondenceRecord = {
    ...item.record,
    decision: {
      choice: opt.choice,
      week: v.t,
      cost: opt.cost,
    },
  };
  const list = (l.correspondence ??= []);
  const existingIdx = list.findIndex((x) => x.id === stored.id);
  if (existingIdx >= 0) list[existingIdx] = stored;
  else list.push(stored);
}
