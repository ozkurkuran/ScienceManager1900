/**
 * Pure helpers for the Grafik project page (route `#/research/:n`).
 * Kept free of React so that tests can run them in node.
 */
import { EVIDENCE_LADDER, type EvidenceLevel } from "../../game/selectors";

/** Index of the staircase step for a level; `null` for the "contradicts" side state. */
export function staircaseStep(level: EvidenceLevel): number | null {
  const i = EVIDENCE_LADDER.indexOf(level);
  return i < 0 ? null : i;
}

/** Height rank used to compare levels: "contradicts" sits below the first step. */
const rank = (level: EvidenceLevel) => staircaseStep(level) ?? -1;

/** How the pawn moved between two readings of the evidence level. */
export function staircaseMove(
  before: EvidenceLevel | null,
  after: EvidenceLevel,
): "up" | "down" | "same" {
  if (before === null) return "same";
  const d = rank(after) - rank(before);
  return d > 0 ? "up" : d < 0 ? "down" : "same";
}

export type SubmitGate = "inactive" | "noReadings" | "blocked" | null;

/**
 * Why the journal covers' "Gönder" buttons are disabled, or `null` when the
 * engine offers a submit command. Before the first reading the reason is
 * always "noReadings", so the player sees why nothing can be sent yet.
 */
export function journalGate({
  status,
  readings,
  canSubmit,
}: {
  status: string;
  readings: number;
  canSubmit: boolean;
}): SubmitGate {
  if (canSubmit) return null;
  if (status !== "active") return "inactive";
  if (readings === 0) return "noReadings";
  return "blocked";
}

/** Badge text for a counter that needs action: at most "9+". */
export const counterText = (n: number) => (n > 9 ? "9+" : String(n));

const CIRCUMFLEX: Record<string, string> = {
  â: "a",
  Â: "A",
  î: "i",
  Î: "I",
  û: "u",
  Û: "U",
  ô: "o",
  Ô: "O",
};
/**
 * Display form of a game string for Grafik UI: no circumflex letters
 * ("Prizma tezgâhı" → "Prizma tezgahı"). Save data keeps the original.
 */
export const plain = (text: string) => text.replace(/[âÂîÎûÛôÔ]/g, (c) => CIRCUMFLEX[c]);

/** Share of the allocated budget already spent, clamped to [0, 1]. */
export function spendShare(spent: number | undefined, allocated: number | null): number {
  if (!allocated || allocated <= 0 || !spent) return 0;
  return Math.min(1, Math.max(0, spent / allocated));
}

export type ChartPoint = {
  x: number;
  y: number;
  top: number;
  bottom: number;
  shared: boolean;
  t: number;
};

/**
 * Positions for the graph-paper chart: the last 24 readings with error bars,
 * plus the H1 (y = 1) and H0 (y = 0) reference lines.
 */
export function chartLayout(
  data: { t: number; y: number; s: number; g: string }[],
  width: number,
  height: number,
  pad = { left: 44, right: 40, top: 16, bottom: 22 },
) {
  const shown = data.slice(-24);
  const range = Math.max(2, ...shown.map((r) => Math.abs(r.y) + r.s));
  const mid = pad.top + (height - pad.top - pad.bottom) / 2;
  const half = (height - pad.top - pad.bottom) / 2;
  const y = (value: number) => mid - (half * value) / range;
  const span = width - pad.left - pad.right;
  const x = (i: number) =>
    shown.length < 2 ? pad.left + span / 2 : pad.left + (i * span) / (shown.length - 1);
  const points: ChartPoint[] = shown.map((r, i) => ({
    x: x(i),
    y: y(r.y),
    top: y(r.y + r.s),
    bottom: y(r.y - r.s),
    shared: r.g === "common",
    t: r.t,
  }));
  return { points, h1: y(1), h0: y(0) };
}

/** Tabs of the project page; the notebook and the file are separate tabs only on phones. */
export type ProjectTab = "notebook" | "publish" | "strengthen" | "decisions" | "file";
const DESK_TABS: readonly ProjectTab[] = ["publish", "strengthen", "decisions"];
const PHONE_TABS: readonly ProjectTab[] = ["notebook", ...DESK_TABS, "file"];

/**
 * Tab named by a deep link (`#/research/3?tab=publish`), or `null` when the
 * value is missing or names a tab the current layout does not have.
 */
export function projectTabParam(value: string | null, mobile: boolean): ProjectTab | null {
  const tabs = mobile ? PHONE_TABS : DESK_TABS;
  return tabs.find((tab) => tab === value) ?? null;
}
