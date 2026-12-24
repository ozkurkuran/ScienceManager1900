import type { Start } from "../../../../../packages/contracts";
import { burn, yearEnd, type View } from "../../../../../packages/engine";
import { fields } from "../../../../../packages/content";
import { paperLevel, runway, type EvidenceLevel } from "../../game/selectors";

/**
 * "Haftanın kariyeri": one shared start per ISO week. Everything follows from
 * the week's name, so nothing is downloaded and the save format is unchanged.
 */
const DAY = 86400000;
const WEEK = 7 * DAY;
const PREFIX = "hafta-";

/** Last week that counts: the end of 1903, about half an hour of play. */
export const CHALLENGE_YEARS: readonly [number, number] = [1900, 1903];
export const HORIZON = yearEnd(CHALLENGE_YEARS[1]);

export type Challenge = {
  /** ISO week, e.g. "2026-W52". */
  id: string;
  seed: string;
  field: number;
  scenario: Start;
  difficulty: 1 | 2;
};

/** Every start was played to the horizon by the test bot in several fields. */
const STARTS: readonly (readonly [Start, 1 | 2])[] = [
  ["standard", 1],
  ["scholar", 1],
  ["inventor", 1],
  ["university", 1],
  ["standard", 2],
  ["rescue", 1],
  ["investor", 1],
];

/** Monday 00:00 UTC of the ISO week that contains `ms`. */
const mondayOf = (ms: number) => {
  const day = Math.floor(ms / DAY);
  // 1 January 1970 was a Thursday.
  return (day - ((((day + 3) % 7) + 7) % 7)) * DAY;
};
/** Monday of ISO week 1: the week with 4 January in it. */
const firstMonday = (year: number) => mondayOf(Date.UTC(year, 0, 4));

/** ISO 8601 week name of a moment, in UTC. */
export function isoWeek(ms: number): string {
  const monday = mondayOf(ms);
  // The week belongs to the year of its Thursday.
  const year = new Date(monday + 3 * DAY).getUTCFullYear();
  const week = Math.round((monday - firstMonday(year)) / WEEK) + 1;
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/** Running number of an ISO week; consecutive weeks differ by one, also at New Year. */
export function weekNumber(id: string): number | null {
  const parts = /^(\d{4})-W(\d{2})$/.exec(id);
  if (!parts) return null;
  const monday = firstMonday(Number(parts[1])) + (Number(parts[2]) - 1) * WEEK;
  return isoWeek(monday) === id ? Math.round((monday - 4 * DAY) / WEEK) : null;
}

export function challengeOf(id: string): Challenge | null {
  const n = weekNumber(id);
  if (n === null || n < 0) return null;
  const [scenario, difficulty] = STARTS[n % STARTS.length];
  return { id, seed: PREFIX + id, field: n % fields.length, scenario, difficulty };
}
export const currentChallenge = (now = Date.now()) => challengeOf(isoWeek(now))!;
/** Moment the next challenge replaces the current one. */
export const challengeEnds = (now = Date.now()) => mondayOf(now) + WEEK;

export type CareerStart = {
  seed: string;
  departments?: number[];
  scenario?: Start;
  difficulty?: number;
  historical?: boolean;
  legacy?: unknown;
};
/** The challenge a career belongs to; changed settings or a keepsake disqualify it. */
export function challengeFor(c: CareerStart): Challenge | null {
  if (!c.seed.startsWith(PREFIX) || c.legacy || !c.historical) return null;
  const challenge = challengeOf(c.seed.slice(PREFIX.length));
  return challenge &&
    c.departments?.length === 1 &&
    c.departments[0] === challenge.field &&
    c.scenario === challenge.scenario &&
    (c.difficulty ?? 1) === challenge.difficulty
    ? challenge
    : null;
}

export const POINTS = {
  paper: 100,
  reputation: 10,
  /** Per week the cash would last, up to two years. */
  cashWeek: 2,
  cashWeeks: 104,
  evidence: {
    insufficient: 0,
    inconclusive: 0,
    preliminary: 20,
    contradicts: 20,
    strong: 40,
    reproducible: 60,
    verified: 80,
  } satisfies Record<EvidenceLevel, number>,
} as const;

export type Score = {
  total: number;
  papers: number;
  evidence: number;
  reputation: number;
  cash: number;
  /** Papers published in each year. */
  years: number[];
  bankrupt: boolean;
};
type Scored = Pick<View, "t" | "papers" | "lab">;

/** Score from what the player can see; later papers and money do not count. */
export function scoreOf(v: Scored): Score {
  const until = Math.min(v.t, HORIZON);
  const own = v.papers.filter((p) => p.a === v.lab.id && p.t <= until);
  const cash = v.lab.ledger.reduce((sum, [t, , amount]) => (t <= until ? sum + amount : sum), 0);
  const bankrupt = v.lab.dead && v.t <= HORIZON;
  const weeks = bankrupt ? 0 : Math.min(POINTS.cashWeeks, runway(cash, burn(v.lab)) ?? POINTS.cashWeeks);
  const papers = own.length * POINTS.paper;
  const evidence = own.reduce((sum, p) => sum + POINTS.evidence[paperLevel(p)], 0);
  const reputation = Math.max(0, v.lab.rep) * POINTS.reputation;
  const cashPoints = weeks * POINTS.cashWeek;
  const years: number[] = [];
  for (let year = CHALLENGE_YEARS[0]; year <= CHALLENGE_YEARS[1]; year++)
    years.push(own.filter((p) => p.t > yearEnd(year - 1) && p.t <= yearEnd(year)).length);
  return {
    total: papers + evidence + reputation + cashPoints,
    papers,
    evidence,
    reputation,
    cash: cashPoints,
    years,
    bankrupt,
  };
}
/**
 * The state the score is read from: the last week of the challenge, or a career
 * that ended before it. Reputation and evidence go on changing afterwards, so a
 * career played further, or one of an older week, no longer sets a result.
 */
export const isScorable = (id: string, v: Pick<View, "t" | "over">, now = Date.now()) => {
  const age = weekNumber(isoWeek(now))! - (weekNumber(id) ?? -Infinity);
  return (age === 0 || age === 1) && (v.t === HORIZON || (v.over && v.t < HORIZON));
};
export const isFinished = (v: Pick<View, "t" | "over">) => v.over || v.t >= HORIZON;
