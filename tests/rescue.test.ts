import { expect, test } from "vitest";
import {
  RESCUE,
  RESCUE_LEAN,
  RESCUE_LOAN,
  RESCUE_PARTNER,
  budgetPreview,
  burn,
  counterCost,
  heading,
  legalActions,
  member,
  motivation,
  projectView,
  recentFalls,
  rescuePaths,
  rescueTerms,
  restore,
  runwayWeeks,
  serialize,
  settledWeeks,
  step,
  createWorld,
  validateCommand,
} from "../packages/engine";
import type { World } from "../packages/contracts";

const career = () => createWorld("rescue", 1, true, true, [0]);
const lab = (w: World) => w.labs[0];
const rescueOf = (w: World) => lab(w).features!.rescue!;
const view = (w: World) => projectView(w, 0);

/** Hires until the salaries empty the cash box; nobody publishes anything. */
function insolvent() {
  const w = career();
  for (const i of [1, 2, 3, 4, 5]) step(w, { type: "hire", i });
  while (!lab(w).features?.rescue?.open && !lab(w).dead) step(w);
  return w;
}
/** A career whose cash is emptied by hand (the log no longer explains it). */
function broke(w = career()) {
  lab(w).cash = 0;
  step(w);
  return w;
}
const weeks = (w: World, n: number, cash?: number) => {
  for (let i = 0; i < n; i++) {
    if (cash !== undefined) lab(w).cash = cash;
    step(w);
  }
};

test("insolvency opens a creditor meeting instead of ending a renewed career", () => {
  const w = insolvent();
  expect(lab(w).dead).toBe(false);
  expect(lab(w).cash).toBeGreaterThanOrEqual(0);
  expect(rescueOf(w).open).toMatchObject({ since: w.t, due: w.t + RESCUE.decisionWeeks });
  expect(lab(w).inbox.some((n) => n.kind === "rescueOpen" && n.score >= 90)).toBe(true);
  expect(rescuePaths(rescueOf(w), w.t)).toEqual([RESCUE_LOAN, RESCUE_PARTNER, RESCUE_LEAN]);
});

test("a career logged before the rules still ends at its first insolvency", () => {
  const w = career();
  w.renewalStart = Infinity;
  lab(w).cash = 0;
  step(w);
  expect(lab(w).dead).toBe(true);
  expect(lab(w).features?.rescue).toBeUndefined();
});

test("a rescue replays from the command log", () => {
  const w = insolvent();
  step(w, { type: "rescue", i: RESCUE_LEAN, n: 2 });
  weeks(w, 6);
  const again = restore(serialize(w));
  expect(again.labs[0].features).toEqual(lab(w).features);
  expect(again.labs[0].cash).toBe(lab(w).cash);
});

test("only an open meeting accepts a well-formed answer", () => {
  const quiet = view(career());
  expect(validateCommand(quiet, { type: "rescue", i: 1 })).toBe(false);
  const v = view(insolvent());
  expect(validateCommand(v, { type: "rescue", i: 1 })).toBe(true);
  for (const bad of [
    { type: "rescue" },
    { type: "rescue", i: 0 },
    { type: "rescue", i: 4 },
    { type: "rescue", i: 1.5 },
    { type: "rescue", i: 1, n: 0 },
    { type: "rescue", i: 3 },
    { type: "rescue", i: 3, n: 99 },
    { type: "rescue", i: 3, n: 1, q: 1 },
  ])
    expect(validateCommand(v, bad), JSON.stringify(bad)).toBe(false);
});

for (const path of [RESCUE_LOAN, RESCUE_PARTNER, RESCUE_LEAN] as const)
  test("the dialog's terms are what the player gets · path " + path, () => {
    const w = insolvent();
    const { cash, rep } = lab(w);
    const terms = rescueTerms(view(w).lab, w.t, view(w).papers, 1);
    step(w, path === RESCUE_LEAN ? { type: "rescue", i: 3, n: 1 } : { type: "rescue", i: path });
    const got = [terms.loan, terms.partner, terms.lean][path - 1].cash;
    expect(lab(w).cash - cash).toBe(got);
    expect(rescueOf(w).open).toBeUndefined();
    expect(rescueOf(w).chapter?.path).toBe(path);
    if (path === RESCUE_PARTNER) expect(rep - lab(w).rep).toBe(terms.partner.reputation);
    if (path === RESCUE_LEAN) {
      expect(lab(w).staff).toEqual([0, 1]);
      expect(burn(lab(w))).toBe(terms.lean.weekly);
      expect(settledWeeks(lab(w), 1, w.t)).toBe(RESCUE.lean.term);
    }
    // Whatever was chosen, the laboratory is safe for at least half a year.
    expect(lab(w).cash).toBeGreaterThanOrEqual(25 * burn(lab(w)));
  });

test("creditors' money does not look like income to the delegated management", () => {
  const w = career();
  lab(w).grants = [9999, 9999];
  weeks(w, 60, 200_000);
  step(broke(w), { type: "rescue", i: RESCUE_LOAN });
  expect(lab(w).cash).toBeGreaterThan(0);
  expect(runwayWeeks(lab(w), w.t)).not.toBe(Infinity);
});

test("an ignored meeting ends with the lean plan after the announced weeks", () => {
  const w = insolvent();
  weeks(w, RESCUE.decisionWeeks);
  expect(rescueOf(w).open).toBeUndefined();
  expect(rescueOf(w).chapter).toMatchObject({ path: RESCUE_LEAN, imposed: true });
  expect(lab(w).staff).toHaveLength(2);
  expect(lab(w).dead).toBe(false);
});

test("a delegation stops at the meeting; delegating again accepts the default", () => {
  const w = career();
  lab(w).cash = 3 * burn(lab(w));
  lab(w).grants = [9999, 9999];
  step(w, { type: "delegate", i: 1901, m: 0, n: 10 });
  expect(rescueOf(w).open?.since).toBe(w.t);
  expect(w.t).toBeLessThan(10);
  step(w, { type: "delegate", i: 1901, m: 0, n: 10 });
  expect(rescueOf(w).chapter).toMatchObject({ path: RESCUE_LEAN, imposed: true });
});

test("a loan is repaid in instalments the forecast shows, and ends well", () => {
  const w = broke();
  step(w, { type: "rescue", i: RESCUE_LOAN });
  const { from, instalment, left } = rescueOf(w).chapter!;
  weeks(w, RESCUE.loan.grace - 1, 200_000);
  const due = budgetPreview(view(w), 2);
  expect(due[0].t).toBe(from + RESCUE.loan.grace);
  expect(due[0].cash - due[1].cash).toBeLessThan(lab(w).cash - due[0].cash);
  weeks(w, 1, 200_000);
  expect(rescueOf(w).chapter!.left).toBe(left! - instalment!);
  // No papers within two years: the bank adds instalments.
  weeks(w, RESCUE.loan.paperWeeks - RESCUE.loan.grace, 200_000);
  expect(rescueOf(w).chapter!.goal).toBe(false);
  const rep = lab(w).rep;
  while (rescueOf(w).chapter) weeks(w, 1, 200_000);
  const record = rescueOf(w).past![0];
  expect(record).toMatchObject({ path: RESCUE_LOAN, saved: true });
  expect(record.paid).toBe(left! + RESCUE.loan.bonus * instalment!);
  expect(lab(w).rep).toBeGreaterThanOrEqual(rep + RESCUE.reward.reputation);
  expect(lab(w).inbox.some((n) => n.kind === "rescueDone" && n.score >= 90)).toBe(true);
});

test("papers in time shorten the loan", () => {
  const w = broke();
  step(w, { type: "rescue", i: RESCUE_LOAN });
  const { left, instalment } = rescueOf(w).chapter!;
  for (let q = 0; q < RESCUE.loan.papers; q++)
    w.papers.push({ t: w.t + 1, a: 0, q, j: 0, p: 0.9, groups: 1, refs: [], verification: false });
  weeks(w, 1);
  expect(rescueOf(w).chapter).toMatchObject({ goal: true, left: left! - RESCUE.loan.bonus * instalment! });
});

test("the partner takes a fifth of the income, for a while", () => {
  const w = broke();
  step(w, { type: "rescue", i: RESCUE_PARTNER });
  const at = lab(w).ledger.length;
  while (rescueOf(w).chapter) weeks(w, 1, 200_000);
  const sum = (kinds: string[]) =>
    lab(w).ledger.slice(at).reduce((n, [, kind, amount]) => n + (kinds.includes(kind) ? amount : 0), 0);
  const income = sum(["grant", "royalty", "priority", "stipend"]);
  expect(income).toBeGreaterThan(0);
  expect(-sum(["rescueShare"])).toBeCloseTo(income * RESCUE.partner.share, -2);
  expect(rescueOf(w).past![0].saved).toBe(true);
});

test("the third insolvency in ten years ends the career, a later one does not", () => {
  const twice = () => {
    const w = broke();
    step(w, { type: "rescue", i: RESCUE_LOAN });
    broke(w);
    expect(rescueOf(w).past![0]).toMatchObject({ path: RESCUE_LOAN, saved: false });
    // The bank does not lend twice.
    expect(rescuePaths(rescueOf(w), w.t)).toEqual([RESCUE_PARTNER, RESCUE_LEAN]);
    step(w, { type: "rescue", i: RESCUE_LEAN, n: 0 });
    return w;
  };
  const reckless = broke(twice());
  expect(lab(reckless).dead).toBe(true);
  expect(recentFalls(rescueOf(reckless), reckless.t)).toHaveLength(RESCUE.limit);

  const patient = twice();
  weeks(patient, RESCUE.window, 200_000);
  expect(lab(broke(patient)).dead).toBe(false);
});

test("the early warning needs a shortfall and comes rarely", () => {
  const w = career();
  expect(heading(lab(w), w.t)).toBe(false);
  for (const i of [1, 2, 3]) step(w, { type: "hire", i });
  lab(w).grants = [9999, 9999];
  weeks(w, 90, 8 * burn(lab(w)));
  const warned = lab(w).inbox.filter((n) => n.kind === "rescueWarn");
  expect(warned).toHaveLength(1);
});

/** Same staff, one person tired and open to offers. */
function tempted(renewalStart: number) {
  const w = career();
  w.renewalStart = renewalStart;
  step(w, { type: "hire", i: 1 });
  Object.assign(member(lab(w).institute, 1), { offer: { lab: 1, due: w.t + 4 }, motivation: 20, fatigue: 90 });
  const cash = lab(w).cash;
  step(w, { type: "counter", i: 1 });
  expect(cash - lab(w).cash).toBe(counterCost(1));
  return w;
}
test("a paid counter-offer settles the matter for two years", () => {
  const w = tempted(0);
  const person = () => member(lab(w).institute, 1);
  expect(motivation(person())).toBeGreaterThanOrEqual(80);
  expect(person().fatigue).toBeLessThan(60);
  weeks(w, 103, 200_000);
  expect(lab(w).inbox.filter((n) => n.kind === "offer")).toHaveLength(0);
});
test("older careers keep the old counter-offer", () => {
  const w = tempted(Infinity);
  expect(motivation(member(lab(w).institute, 1))).toBe(35);
  expect(settledWeeks(lab(w), 1, w.t)).toBe(0);
});

test("the meeting does not block ordinary commands", () => {
  const v = view(insolvent());
  expect(legalActions(v).length).toBeGreaterThan(0);
});

/** Borrows, then goes broke again in the same quarter. */
function borrowedTwiceBroke() {
  const w = broke();
  step(w, { type: "rescue", i: RESCUE_LOAN });
  const { left, instalment } = rescueOf(w).chapter!;
  broke(w);
  return { w, left: left!, instalment: instalment! };
}
for (const [name, answer] of [
  ["a partnership", { type: "rescue", i: RESCUE_PARTNER }],
  ["downsizing", { type: "rescue", i: RESCUE_LEAN, n: 0 }],
  ["silence", null],
] as const)
  test("a second insolvency does not cancel the loan: " + name, () => {
    const { w, left, instalment } = borrowedTwiceBroke();
    const { debt } = rescueTerms(lab(w), w.t, w.papers, 0);
    expect(debt).toMatchObject({ left, instalment, first: w.t + RESCUE.loan.grace });
    if (answer) step(w, answer);
    else weeks(w, RESCUE.decisionWeeks);
    const chapter = rescueOf(w).chapter!;
    const signed = chapter.from;
    expect(chapter).toMatchObject({ left, instalment });
    // The announced end includes the last instalment.
    expect(chapter.until).toBeGreaterThanOrEqual(signed + RESCUE.loan.grace);
    const { until } = chapter;
    const at = lab(w).ledger.length;
    weeks(w, signed + RESCUE.loan.grace - w.t - 1, 200_000);
    expect(rescueOf(w).chapter!.left).toBe(left);
    weeks(w, 1, 200_000);
    expect(rescueOf(w).chapter!.left).toBe(left - instalment);
    while (rescueOf(w).chapter) weeks(w, 1, 200_000);
    expect(w.t).toBe(until);
    const paid = lab(w).ledger.slice(at).filter((r) => r[1] === "rescueInstalment");
    expect(-paid.reduce((sum, r) => sum + r[2], 0)).toBe(left);
    expect(rescueOf(w).past!.at(-1)).toMatchObject({ saved: true });
  });
test("an old debt does not prolong the partner's share or the rent discount", () => {
  for (const [i, kind, term] of [
    [RESCUE_PARTNER, "rescueShare", RESCUE.partner.term],
    [RESCUE_LEAN, "rescueRelief", RESCUE.lean.term],
  ] as const) {
    const { w } = borrowedTwiceBroke();
    step(w, i === RESCUE_LEAN ? { type: "rescue", i, n: 0 } : { type: "rescue", i });
    const from = w.t;
    while (rescueOf(w).chapter) weeks(w, 1, 200_000);
    const last = lab(w).ledger.filter((r) => r[1] === kind).at(-1)!;
    expect(w.t).toBeGreaterThan(from + term);
    expect(last[0]).toBeLessThanOrEqual(from + term);
  }
});
