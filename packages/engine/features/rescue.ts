import type { Command, Lab, Paper, World } from "../../contracts";
import { member } from "../academy";
import { operatingCost } from "../edition";
import { burn, type View } from "../index";
import { onStaffDeparted } from "../institution";
import { encourage, leave, salaryOf } from "../operations";
import { timeline } from "../planning";
import { canSell, removeDevice, resaleValue } from "../resale";
import { outlook } from "./rescueBudget";
import { settle } from "./shared";
import type { Feature, FeatureHooks } from "./types";

export * from "./rescueBudget";

/** The three agreements a creditor meeting can end with. */
export const RESCUE_LOAN = 1;
export const RESCUE_PARTNER = 2;
export const RESCUE_LEAN = 3;
export type RescuePath = typeof RESCUE_LOAN | typeof RESCUE_PARTNER | typeof RESCUE_LEAN;

export const RESCUE = {
  /** Creditors wait this long; then the lean plan is imposed. */
  decisionWeeks: 4,
  /** At most `limit` rescues within `window` weeks: the next insolvency ends the career. */
  limit: 2,
  window: 520,
  loan: {
    /** Loan size, in weeks of today's costs. */
    weeks: 36,
    interest: 0.15,
    instalments: 16,
    every: 13,
    /** First instalment, in weeks after the agreement. */
    grace: 26,
    /** Publish this many papers within `paperWeeks`: `bonus` instalments are forgiven, otherwise added. */
    papers: 4,
    paperWeeks: 104,
    bonus: 2,
  },
  partner: { weeks: 32, share: 0.2, term: 156, every: 13, reputation: 0.15 },
  lean: {
    /** Costs of the smaller laboratory covered by the settlement. */
    weeks: 26,
    severance: 6,
    /** Share of the running costs the landlord and suppliers waive. */
    relief: 0.15,
    term: 104,
    every: 4,
    morale: -15,
    devices: 2,
  },
  reward: { reputation: 5, motivation: 10 },
  warning: { from: 52, ahead: 26, every: 78 },
} as const;

export type RescueChapter = {
  path: RescuePath;
  from: number;
  /** Week the agreement ends; for a loan, the last planned instalment. */
  until: number;
  /** Cash received when the agreement was signed. */
  cash: number;
  /** Paid back so far. */
  paid: number;
  /** Bank debt still owed and the size of one instalment; a debt outlives a broken agreement. */
  left?: number;
  instalment?: number;
  /** Instalments of an earlier loan paid during this agreement. */
  repaid?: number;
  /** Loan: whether the paper condition was met; absent while it is open. */
  goal?: boolean;
  /** Partnership: the laboratory that shares the income. */
  partner?: number;
  /** Partnership: ledger entries already shared. */
  mark?: number;
  /** The creditors decided because nobody answered. */
  imposed?: true;
};
export type RescueRecord = {
  path: RescuePath;
  from: number;
  to: number;
  papers: number;
  paid: number;
  saved: boolean;
};
export type RescueState = {
  /** Weeks of every insolvency, oldest first. */
  falls?: number[];
  /** The creditor meeting that waits for an answer. */
  open?: { since: number; due: number; bridge: number; partner?: number; debt?: { left: number; instalment: number } };
  chapter?: RescueChapter;
  past?: RescueRecord[];
  warned?: number;
  /** Staff agreements by person: no rival offers before this week. */
  settled?: Record<number, number>;
};

const stateOf = (l: Lab): RescueState => ((l.features ??= {}).rescue ??= {});
const hundreds = (n: number) => Math.round(n / 100) * 100;

// ---------- What the player can know ----------
/** Insolvencies that still count against the career. */
export const recentFalls = (s: RescueState | undefined, t: number) =>
  (s?.falls ?? []).filter((week) => t - week < RESCUE.window);

const usedSince = (s: RescueState, t: number, path: RescuePath) =>
  s.past?.some((x) => x.path === path && t - x.from < RESCUE.window) ?? false;

/** A lender and a partner each step in once per window; downsizing is always possible. */
export function rescuePaths(s: RescueState | undefined, t: number): RescuePath[] {
  if (!s?.open) return [];
  const paths: RescuePath[] = [];
  if (!usedSince(s, t, RESCUE_LOAN)) paths.push(RESCUE_LOAN);
  if (s.open.partner !== undefined && !usedSince(s, t, RESCUE_PARTNER)) paths.push(RESCUE_PARTNER);
  return [...paths, RESCUE_LEAN];
}

/** The specialist worth keeping when nobody chooses: the most skilled, then the most loyal. */
export function suggestedKeep(l: Lab): number {
  const worth = (i: number) => {
    const p = member(l.institute, i);
    return 100 * p.skill + (p.loyalty ?? 0);
  };
  return l.staff.filter(Boolean).reduce((best, i) => (!best || worth(i) > worth(best) ? i : best), 0);
}

/** Applies the lean plan to `l` and reports the money it moves. */
function downsize(l: Lab, t: number, papers: Paper[], keep: number, breakdowns?: Record<number, number>) {
  const gone = l.staff.filter((i) => i && i !== keep);
  let severance = 0;
  for (const slot of gone) {
    const field = member(l.institute, slot).specialty;
    severance += RESCUE.lean.severance * salaryOf(slot);
    leave(l, slot);
    onStaffDeparted(l, slot, "dismissed", t, field);
  }
  let sales = 0,
    sold = 0;
  while (l.devices.length > RESCUE.lean.devices) {
    // The least valuable instruments go first; those tied to a project stay.
    const spare = l.devices
      .map((_, d) => ({ d, value: resaleValue(l, d, t, papers) }))
      .filter((x) => canSell(l, x.d))
      .sort((x, y) => x.value - y.value || y.d - x.d)[0];
    if (!spare) break;
    removeDevice(l, spare.d, breakdowns);
    sales += spare.value;
    sold++;
  }
  return { gone, severance, sales, sold };
}

export type RescueTerms = {
  /** What an earlier loan still costs, whichever path is chosen. */
  debt?: { left: number; instalment: number; first: number; last: number };
  loan: { cash: number; instalment: number; total: number; first: number; last: number };
  partner: { cash: number; reputation: number; until: number; yearly: number };
  lean: {
    /** Net cash after severance, sales and the settlement. */
    cash: number;
    gone: number[];
    severance: number;
    sold: number;
    sales: number;
    weekly: number;
    relief: number;
    until: number;
  };
};

/** Exact terms of each path today. The dialog and the engine use the same numbers. */
export function rescueTerms(l: Lab, t: number, papers: Paper[], keep: number): RescueTerms {
  const weekly = burn(l);
  const { bridge = 0, debt } = l.features?.rescue?.open ?? {};
  const { loan, partner, lean } = RESCUE;
  const first = t + loan.grace;
  const principal = hundreds(loan.weeks * weekly);
  const instalment = Math.ceil((principal * (1 + loan.interest)) / loan.instalments / 100) * 100;
  // Try the lean plan on a copy: only what it changes needs a deep copy.
  const { inbox, ledger, features, ...rest } = l;
  const small = { ...structuredClone(rest), inbox: [], ledger: [] } as Lab;
  const cut = downsize(small, t, papers, keep);
  const after = burn(small);
  const own = l.cash + cut.sales - cut.severance;
  const settlement = Math.max(0, hundreds(lean.weeks * after - own));
  return {
    ...(debt ? { debt: { ...debt, first, last: first + (Math.ceil(debt.left / debt.instalment) - 1) * loan.every } } : {}),
    loan: {
      cash: Math.max(0, principal - bridge),
      instalment,
      total: instalment * loan.instalments,
      first,
      last: first + (loan.instalments - 1) * loan.every,
    },
    partner: {
      cash: Math.max(0, hundreds(partner.weeks * weekly) - bridge),
      reputation: Math.round(l.rep * partner.reputation),
      until: t + partner.term,
      yearly: hundreds(outlook(l, t).income * partner.share),
    },
    lean: {
      cash: cut.sales - cut.severance + settlement,
      gone: cut.gone,
      severance: cut.severance,
      sold: cut.sold,
      sales: cut.sales,
      weekly: after,
      relief: Math.round(operatingCost(small) * lean.relief),
      until: t + lean.term,
    },
  };
}

/** Instalment due in week `t`, for the budget forecast; an earlier loan runs on under any agreement. */
export function rescuePayment(l: Lab, t: number): number {
  const c = l.features?.rescue?.chapter;
  if (!c?.left) return 0;
  const after = t - c.from - RESCUE.loan.grace;
  return after >= 0 && after % RESCUE.loan.every === 0 ? Math.min(c.left, c.instalment!) : 0;
}

/** Costs outrun the usual income and the cash will be gone within half a year. */
export function heading(l: Lab, t: number): boolean {
  if (t < RESCUE.warning.from || l.features?.rescue?.open) return false;
  const { balance } = outlook(l, t);
  return balance < 0 && l.cash + (balance * RESCUE.warning.ahead) / 52 < 4 * burn(l);
}

// ---------- Insolvency ----------
function closeChapter(w: World, l: Lab, saved: boolean) {
  const s = stateOf(l),
    c = s.chapter;
  if (!c) return;
  const papers = w.papers.filter((p) => p.a === l.id && p.t > c.from).length;
  s.past = [...(s.past ?? []), { path: c.path, from: c.from, to: w.t, papers, paid: c.paid + (c.repaid ?? 0), saved }];
  delete s.chapter;
}

/**
 * The institute cannot pay `need`. Creditors bridge the gap and call a meeting,
 * unless they have already rescued it too often; then this returns false.
 */
export function holdCreditors(w: World, l: Lab, need: number, h: FeatureHooks): boolean {
  const s = stateOf(l);
  if (!s.open) {
    if (recentFalls(s, w.t).length >= RESCUE.limit) return false;
    // Going broke again does not wipe out the bank's claim.
    const { left = 0, instalment = 0 } = s.chapter ?? {};
    closeChapter(w, l, false);
    s.falls = [...(s.falls ?? []), w.t];
    const partner = w.labs
      .filter((x) => x.id !== l.id && !x.dead)
      .reduce<Lab | undefined>((best, x) => (!best || x.rep > best.rep ? x : best), undefined);
    s.open = {
      since: w.t,
      due: w.t + RESCUE.decisionWeeks,
      bridge: 0,
      ...(partner ? { partner: partner.id } : {}),
      ...(left > 0 ? { debt: { left, instalment } } : {}),
    };
    h.news("rescueOpen", 100);
  }
  const gap = need - l.cash;
  h.book("rescueBridge", gap);
  s.open.bridge += gap;
  return true;
}

function sign(w: World, l: Lab, path: RescuePath, keep: number, h: FeatureHooks, imposed = false) {
  const s = stateOf(l),
    t = w.t,
    papers = h.view().papers;
  const terms = rescueTerms(l, t, papers, keep);
  const debt = s.open!.debt;
  /** An older debt may take longer than the new agreement. */
  const end = (until: number) => Math.max(until, terms.debt?.last ?? 0);
  const base = { path, from: t, paid: 0, ...debt, ...(imposed ? { imposed: true as const } : {}) };
  if (path === RESCUE_LOAN) {
    const { cash, total, instalment, last } = terms.loan;
    h.book("rescueLoan", cash);
    s.chapter = { ...base, until: end(last), cash, left: total + (debt?.left ?? 0), instalment: instalment + (debt?.instalment ?? 0) };
  } else if (path === RESCUE_PARTNER) {
    const { cash, reputation, until } = terms.partner;
    h.book("rescuePartner", cash);
    l.rep -= reputation;
    s.chapter = { ...base, until: end(until), cash, partner: s.open!.partner, mark: l.ledger.length };
  } else {
    const { cash, severance, sales, until } = terms.lean;
    downsize(l, t, papers, keep, timeline(w, l).breakdowns);
    if (sales) h.book("sell", sales);
    if (severance) h.book("rescueSeverance", -severance);
    const settlement = cash - sales + severance;
    if (settlement) h.book("rescueSettle", settlement);
    for (const i of l.staff) encourage(member(l.institute, i), RESCUE.lean.morale);
    // Whoever is asked to stay gets the promise that goes with it.
    if (keep) settle(l, keep, until);
    s.chapter = { ...base, until: end(until), cash };
  }
  delete s.open;
  h.news(imposed ? "rescueImposed" : "rescueSigned", imposed ? 100 : 80);
}

// ---------- The chapter, week by week ----------
function finish(w: World, l: Lab, h: FeatureHooks) {
  closeChapter(w, l, true);
  l.rep += RESCUE.reward.reputation;
  for (const i of l.staff) encourage(member(l.institute, i), RESCUE.reward.motivation);
  h.news("rescueDone", 96);
}

/** Pays the instalment due this week and returns it. */
function payDebt(w: World, l: Lab, c: RescueChapter, h: FeatureHooks): number {
  const due = rescuePayment(l, w.t);
  if (due) {
    h.book("rescueInstalment", -due);
    c.left! -= due;
  }
  return due;
}
/** The agreement has run its term and nothing is owed any more. */
const settledUp = (w: World, c: RescueChapter) => w.t >= c.until && !c.left;

function loanWeek(w: World, l: Lab, c: RescueChapter, h: FeatureHooks) {
  const { papers, paperWeeks, bonus } = RESCUE.loan;
  c.paid += payDebt(w, l, c, h);
  if (c.goal === undefined) {
    const own = w.papers.filter((p) => p.a === l.id && p.t > c.from).length;
    if (own >= papers) {
      c.goal = true;
      c.left = Math.max(0, c.left! - bonus * c.instalment!);
      c.until -= bonus * RESCUE.loan.every;
      h.news("rescueGoal", 92);
    } else if (w.t - c.from >= paperWeeks) {
      c.goal = false;
      c.left! += bonus * c.instalment!;
      c.until += bonus * RESCUE.loan.every;
      h.news("rescueMiss", 92);
    }
  }
  if (c.left! <= 0) finish(w, l, h);
}

const SHARED = new Set(["grant", "royalty", "priority", "stipend"]);
function partnerWeek(w: World, l: Lab, c: RescueChapter, h: FeatureHooks) {
  const { every, share, term } = RESCUE.partner;
  // The share ends with the partnership; an older debt may take longer.
  if (w.t - c.from <= term && (w.t - c.from) % every === 0) {
    const income = l.ledger
      .slice(c.mark)
      .reduce((sum, [, kind, n]) => sum + (SHARED.has(kind) && n > 0 ? n : 0), 0);
    const part = Math.round(income * share);
    if (part) h.book("rescueShare", -part);
    c.paid += part;
    c.mark = l.ledger.length;
  }
  c.repaid = (c.repaid ?? 0) + payDebt(w, l, c, h);
  if (settledUp(w, c)) finish(w, l, h);
}

function leanWeek(w: World, l: Lab, c: RescueChapter, h: FeatureHooks) {
  const { every, relief, term } = RESCUE.lean;
  if (w.t - c.from <= term && (w.t - c.from) % every === 0)
    h.book("rescueRelief", Math.round(operatingCost(l) * every * relief));
  c.repaid = (c.repaid ?? 0) + payDebt(w, l, c, h);
  if (settledUp(w, c)) finish(w, l, h);
}

export const rescue: Feature = {
  valid(v: View, c: Command) {
    const s = v.lab.features?.rescue;
    if (!rescuePaths(s, v.t).includes(c.i as RescuePath)) return false;
    if (c.i !== RESCUE_LEAN) return Object.keys(c).length === 2;
    return Object.keys(c).length === 3 && Number.isInteger(c.n) && v.lab.staff.includes(c.n!);
  },
  act(w, l, c, h) {
    sign(w, l, c.i as RescuePath, c.n ?? 0, h);
  },
  week(w, l, h) {
    const s = l.features?.rescue;
    if (s?.open) {
      if (w.t >= s.open.due) sign(w, l, RESCUE_LEAN, suggestedKeep(l), h, true);
      return;
    }
    if (s?.chapter) {
      const run = { [RESCUE_LOAN]: loanWeek, [RESCUE_PARTNER]: partnerWeek, [RESCUE_LEAN]: leanWeek };
      run[s.chapter.path](w, l, s.chapter, h);
    }
    if (w.t - (s?.warned ?? -Infinity) >= RESCUE.warning.every && heading(l, w.t)) {
      stateOf(l).warned = w.t;
      h.news("rescueWarn", 92);
    }
  },
};
