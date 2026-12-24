import { expect, test } from "vitest";
import { starts } from "../packages/contracts";

import {
  createWorld,
  setScenario,
  step,
  serialize,
  restore,
  projectView,
  legalActions,
  invitationTerms,
  installment,
  race,
  member,
  teamFactor,
} from "../packages/engine";
import { advanceTo } from "../apps/web/advance";
import { ready } from "../apps/web/src/game/advance";

const world = () => createWorld("1900", 1, true, true, [0]);
/** Careers from before the stories still receive invitations; see stories.test.ts for new ones. */
const olderWorld = () => {
  const w = world();
  w.renewalStart = 1e6;
  return w;
};
for (const start of starts)
  test("replays " + start, () => {
    const w = olderWorld();
    setScenario(w, start);
    const l = w.labs[0];
    expect(l.cash).toBe(l.ledger[0][2]);
    if (start === "inventor")
      expect(teamFactor(l, [0], 0, true)).toBeGreaterThan(
        teamFactor(world().labs[0], [0], 0, true),
      );
    if (start === "scholar")
      expect(member(l.institute, 0).skill).toBeGreaterThan(
        member(world().labs[0].institute, 0).skill,
      );
    if (start === "university") expect(l.staff.length).toBe(3);
    step(w, { type: "raceAgainst", i: 2 });
    while (!l.life?.invitation && w.t < 15) step(w);
    const offer = invitationTerms(l)!;
    expect(offer).toBeTruthy();
    const cash = l.cash;
    step(w, { type: "visit", i: 1 });
    expect(l.cash).toBe(cash + offer.pay);
    expect(() => step(w, { type: "visit", i: 1 })).toThrow();
    expect(() => step(w, { type: "raceAgainst", i: 1 })).toThrow();
    w.renewalStart = w.log.length;
    expect(serialize(restore(serialize(w)))).toEqual(serialize(w));
  });
test("debt, race and investment obligations", () => {
  const w = world();
  setScenario(w, "rescue");
  const l = w.labs[0];
  const debt = l.life!.debt;
  while (w.t < 20) {
    const before = l.life!.debt;
    const payment = installment(l, w.t + 1);
    step(w);
    expect(l.life!.debt).toBe(before - payment);
  }
  expect(l.life!.debt).toBe(0);
  expect(debt).toBeGreaterThan(0);
  const v = world();
  setScenario(v, "investor");
  while (v.t < 52) step(v);
  expect(v.labs[0].ledger.some(([, key]) => key === "refund")).toBe(true);
  expect(v.labs[0].life?.lastRace?.week).toBe(52);
  expect(race([{ a: 0, t: 52 }], 52, 1).reward).toBeGreaterThan(0);
  expect(race([{ a: 0, t: 52 }], 104, 1).reward).toBe(0);
  expect(serialize(restore(serialize(v)))).toBe(serialize(v));
});
test("smart advance respects an individual project's data and review", () => {
  const w = world(),
    view = () => projectView(w, 0),
    actions = () => legalActions(view());
  const open = actions().find((c) => c.type === "open")!;
  step(w, open);
  const q = open.q!,
    p = w.labs[0].projects[0];
  expect(() => advanceTo(w, "review", q)).toThrow();
  expect(advanceTo(w, "reading", q).halt).toBe("reading");
  for (let n = 0; n < 10 && !ready(view(), p); n++) advanceTo(w, "ready", q);
  expect(ready(view(), p)).toBe(true);
  expect(() => advanceTo(w, "ready", q)).toThrow();
  step(w, { type: "submit", q, i: 0 });
  const due = p.due;
  while (p.status === "review") advanceTo(w, "review", q);
  expect(w.t).toBe(due);
  expect(serialize(restore(serialize(w)))).toEqual(serialize(w));
});
test("new events stop the clock and older campaigns stay unchanged", () => {
  const w = olderWorld();
  setScenario(w, "standard");
  const next = w.nextVisit!;
  for (let i = 0; i < next && w.t < next; i++) advanceTo(w, "event");
  expect(w.t).toBe(next);
  const old = world();
  expect(serialize(restore(serialize(old)))).not.toContain("scenario");
  expect(() => setScenario(w, "standard")).toThrow();
});
test("archive emergency can be paid, handled by the team or expire", () => {
  const w = world();
  setScenario(w, "standard");
  const l = w.labs[0],
    p = member(l.institute, 0);
  const flood = () => {
    l.life!.invitation = { kind: 4, due: w.t, person: p.id, slot: 0 };
  };
  flood();
  const money = l.cash;
  step(w, { type: "visit", i: 1 });
  expect(l.cash).toBeLessThan(money);
  expect(l.ledger.at(-1)?.[1]).toBe("salvage");
  flood();
  step(w, { type: "visit", i: 0 });
  expect(p.fatigue).toBe(15);
  flood();
  step(w);
  expect(l.life!.invitation).toBeUndefined();
  expect(l.inbox.some((e) => e.kind === "salvaged")).toBe(true);
});
test("critical news interrupts a targeted skip before the next review", () => {
  const w = olderWorld();
  setScenario(w, "standard");
  const open = legalActions(projectView(w, 0)).find((c) => c.type === "open")!;
  step(w, open);
  const p = w.labs[0].projects[0];
  p.status = "review";
  p.due = 7;
  w.nextVisit = 1;
  expect(advanceTo(w, "review", p.q).halt).toBe("critical");
  expect(w.t).toBe(1);
});
