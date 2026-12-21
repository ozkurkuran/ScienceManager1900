import { expect, test } from "vitest";
import {
  createWorld,
  step,
  projectView,
  restore,
  serialize,
  legalActions,
  carryingCosts,
  operatingCost,
  marketCycle,
  annualCost,
  projectValue,
  responseToPlayer,
  learn,
  lessonFactor,
  cohesion,
  goalMet,
  member,
  fieldOf,
  discovery,
  idleSurcharge,
  IDLE_DEVICE,
  IDLE_STAFF,
  yearAt,
  yearEnd,
  growthHire,
  deviceGroup,
  removeDevice,
  incomeFactor,
  reserveLevy,
  reviewDiscount,
  planRate,
  deviceKind,
  fieldPoints,
  academicWeek,
  validateCommand, lastWeek,
} from "../packages/engine";
import { pilot } from "../packages/content";

function game(seed = "management") {
  const w = createWorld(seed, 1, true, true, [0]);
  return w;
}
test("weekly idle charges only apply to extra devices and unassigned hires", () => {
  const w = game(),
    l = w.labs[0],
    cost = operatingCost(l);
  const play = (type: string) =>
    step(
      w,
      legalActions(projectView(w, 0)).find((a) => a.type === type)!,
    );
  expect(carryingCosts(l)).toEqual({ equipment: 0, staff: 0 });
  play("buy");
  play("hire");
  expect(operatingCost(l)).toBe(cost + IDLE_DEVICE + IDLE_STAFF);
  step(w);
  expect(l.ledger.find((x) => x[1] === "overhead")?.[2]).toBe(
    -operatingCost(l),
  );
  play("open");
  play("assign");
  expect(carryingCosts(l).staff).toBe(0);
  expect(restore(serialize(w))).toEqual(w);
});
test("delegated investment replays with the correct year", () => {
  const w = game();
  step(w, { type: "delegate", m: 0, i: 1906, x: 1, invest: 1 });
  expect(w.labs[0].management?.year).toBe(yearAt(w.t));
  expect(restore(serialize(w))).toEqual(w);
});
test("sector investment rotates, crisis premiums and inflation affect costs", () => {
  const l = game().labs[0];
  expect(marketCycle(1900).inflation).toBe(0);
  expect(marketCycle(1914).crisis).toBeGreaterThan(0);
  expect(marketCycle(1916, "PHY").investment).toBeGreaterThan(
    marketCycle(1920, "PHY").investment,
  );
  l.management!.year = 2026;
  const surcharge = idleSurcharge(l, "device");
  const before = operatingCost(l);
  l.devices.push({ ...l.devices[0] });
  expect(operatingCost(l) - before).toBe(surcharge);
  expect(surcharge).toBeGreaterThan(IDLE_DEVICE);
});
test("rivals react differently to circulated player work and forget old results", () => {
  const w = game();
  w.papers.push({
    a: 0,
    q: 0,
    t: 0,
    p: 1,
    j: 1,
    verification: false,
    groups: 2,
    refs: [],
  });
  const response = (a: number) =>
    responseToPlayer(w.labs[a], projectView(w, a, true).papers, w.t)(0);
  expect(response(1)).toBe(0);
  w.t = 20;
  expect(response(1)).toBeGreaterThan(0);
  expect(response(2)).toBeGreaterThan(response(1));
  expect(response(3)).toBeLessThan(0);
  w.t = 156;
  expect(response(1)).toBe(0);
});
test("career goals and loyalty respond to work, mixed teams gain cohesion", () => {
  const w = game(),
    l = w.labs[0];
  step(
    w,
    legalActions(projectView(w, 0)).find((a) => a.type === "open")!,
  );
  const p = l.projects[0],
    person = member(l.institute!, 0);
  expect(goalMet({ ...person, trait: 2 }, p, fieldOf(p.q, true))).toBe(false);
  expect(
    cohesion([person, { ...person, trait: (person.trait + 1) % 3 }]),
  ).toBeGreaterThan(1);
  for (let i = 0; i < 4; i++) step(w);
  expect(person.loyalty).toBeGreaterThan(0);
});
test("a follow-up preserves the error group and experience is capped", () => {
  const w = game(),
    l = w.labs[0];
  step(
    w,
    legalActions(projectView(w, 0)).find((a) => a.type === "open")!,
  );
  const p = l.projects[0];
  for (let i = 0; i < 10; i++) learn(p);
  expect(lessonFactor(p)).toBeCloseTo(1.15);
  const t = Array.from({ length: 300 }, (_, i) => i + 1).find((t) =>
    discovery(w.seed, t, l, p),
  )!;
  w.t = t - 1;
  p.effort = 100000;
  step(w);
  expect(p.discovery).toBe(t);
  expect(p.data[1].g).toBe(p.data[0].g);
  expect(discovery(w.seed, t, l, p)).toBe(false);
});
test("a year of idle costs, payroll and repair risk lowers investment value", () => {
  const low = annualCost(1000, 0, 100, 10),
    high = annualCost(1000, 600, 100, 26, 0.05);
  expect(low).toBe(2000);
  expect(high).toBeGreaterThan(1000 + 52 * 600 + 2600);
  expect(projectValue(0, high)).toBeLessThan(projectValue(0, low));
});
test("selling a starter device does not exempt purchased devices from idle cost", () => {
  const w = game(),
    l = w.labs[0];
  step(
    w,
    legalActions(projectView(w, 0)).find((a) => a.type === "buy")!,
  );
  step(w, { type: "sell", d: 0 });
  expect(carryingCosts(l).equipment).toBe(IDLE_DEVICE);
  expect(restore(serialize(w))).toEqual(w);
});

test("delegation opens a second independent project or assigns the idle hire", () => {
  for (const spare of [false, true]) {
    const w = game(), l = w.labs[0];
    step(w, { type: "grant", i: 0 });
    step(w, { type: "hire", i: 4 });
    step(w, { type: "sell", d: 1 });
    if (spare) step(w, { type: "buy", i: 0 });
    // Keep only the two device topics, so the choice depends on the spare device.
    for (const q of projectView(w, 0).available)
      if (q > 1) step(w, { type: "decline", q });
    step(w, { type: "open", q: 0, d: 0, m: 0 });
    step(w, { type: "delegate", i: 1900, m: 0, n: 1 });
    expect(l.projects.map(p => p.team)).toEqual(spare ? [[4], [0]] : [[4, 0]]);
    if (spare) expect(l.projects[1].d).toBe(1);
    expect(carryingCosts(l).staff).toBe(0);
    expect(restore(serialize(w))).toEqual(w);
  }
});

test("delegation gives an idle hire a topic that needs no device", () => {
  const w = game(), l = w.labs[0];
  step(w, { type: "grant", i: 0 });
  step(w, { type: "hire", i: 4 });
  step(w, { type: "sell", d: 1 });
  step(w, { type: "open", q: 0, d: 0, m: 0 });
  expect(projectView(w, 0).available.some(q => pilot[q].mode === 2)).toBe(true);
  step(w, { type: "delegate", i: 1900, m: 0, n: 1 });
  expect(l.projects.map(p => p.team)).toEqual([[4], [0]]);
  expect(l.projects[1].d).toBe(-1);
  expect(carryingCosts(l).staff).toBe(0);
  expect(restore(serialize(w))).toEqual(w);
});

test("a market-only specialty requires an affordable device and permission", () => {
  const w = game();
  const l = { ...w.labs[0], cash: 1_000_000, devices: [] };
  const market = legalActions({ ...projectView(w, 0), lab: l, departments: undefined }, false, true);
  const recruit = market.find(c => c.type === "recruit" && c.d === 601301)!;
  expect(growthHire(l, 0, [recruit], [], 2000)).toBeUndefined();
  expect(growthHire(l, 0, [recruit], [], 2000, market)).toEqual(recruit);
  expect(growthHire({ ...l, cash: 412000 }, 0, [recruit], [], 2000, market)).toBeUndefined();
});

test("weekly administration handles a repair between research decisions", () => {
  const w = game(), l = w.labs[0];
  l.devices[0].broken = true;
  step(w, { type: "delegate", i: 1900, m: 0, n: 2 });
  expect(l.ledger.some(([t, k]) => t === 1 && k === "repair")).toBe(true);
  expect(l.devices[0].broken).toBe(false);
});

test("selling an earlier device preserves draft, calibration group and breakdown", () => {
  const w = game(), l = w.labs[0];
  step(w, { type: "buy", i: 0 });
  step(w, { type: "open", q: 0, d: 2, m: 0 });
  l.drafts = { 1: { d: 2, m: 0, t: 0 } };
  const g = deviceGroup(l, 2);
  const log = { 2: 7 };
  removeDevice(l, 0, log);
  expect(l.projects[0].d).toBe(1);
  expect(l.drafts[1].d).toBe(1);
  expect(log).toEqual({ 1: 7 });
  expect(deviceGroup(l, 1)).toBe(g);
  step(w, { type: "buy", i: 0 });
  expect(deviceGroup(l, 2)).not.toBe(g);
});

test("income follows structural inflation and review discounts taper on both sides", () => {
  const l = game().labs[0];
  expect(incomeFactor(l, 2026)).toBeCloseTo(1.12);
  expect(incomeFactor(l, 1914)).toBeCloseTo(1.012);
  expect(reserveLevy(336500, l, 2026)).toBe(100);
  expect(reviewDiscount(0.95, 2) - reviewDiscount(0.94, 2)).toBeCloseTo(0.008);
  expect(reviewDiscount(0.99, 1)).toBe(0);
  expect(reviewDiscount(0.1, 1) - reviewDiscount(0.11, 1)).toBeCloseTo(0.008);
});

test("field instruments shorten forecast work and succession preserves partial expertise", () => {
  const w = game(), l = w.labs[0], s = l.institute!;
  const model = legalActions(projectView(w, 0)).find(a => a.type === "buy" && deviceKind(a.i!) === 2)!.i!;
  l.devices[0].model = model;
  const p = { q: 0, team: [0] };
  expect(planRate(w, l, { ...p, d: 0 }, [])).toBeCloseTo(1.2 * planRate(w, l, { ...p, d: -1 }, []));
  s.people[0].fieldPoints = [2600, 1800];
  w.t = yearEnd(1929) + 1;
  academicWeek(w, l, () => {});
  expect(member(s, 0).id).toBe(7);
  expect(member(s, 1).id).toBe(1);
  expect(fieldPoints(member(s, 0), 1)).toBe(900);
  w.t = yearEnd(1930) + 1;
  academicWeek(w, l, () => {});
  expect(member(s, 1).id).toBe(8);
});

test("unsupported rule sets are rejected instead of replaying with different outcomes", () => {
  const save = JSON.parse(serialize(game()));
  for (const patch of [{management: 2}, {fieldKit: 1}, {growth: 1}, {learningStart: 2}, {payroll: undefined}])
    expect(() => restore(JSON.stringify({ ...save, ...patch }))).toThrow();
});

test("rivals fund a second post, run parallel studies and service equipment", () => {
  const w = game("rival-capacity"), rival = w.labs[1];
  rival.cash = 1_000_000;
  // Both unlocked physics studies need an optical instrument.
  rival.devices.push({ ...rival.devices[0], x: 0, y: 0 });
  let parallel = false;
  for (let i = 0; i < 104; i++) {
    step(w);
    parallel ||= rival.projects.filter(p => p.status === "active").length === 2;
  }
  expect(parallel).toBe(true);
  expect(rival.ledger.some(([, k]) => k === "pay")).toBe(true);
  expect(rival.devices.some(z => z.condition !== undefined)).toBe(true);
  expect(member(rival.institute!, 0).fatigue).toBeDefined();
  expect(w.labs[0].ledger.some(([, k]) => k === "buy")).toBe(false);
});

test("delegation takes a grant before an unaffordable counter and preserves the operating reserve", () => {
  const w = game(), l = w.labs[0];
  step(w, { type: "hire", i: 1 });
  member(l.institute!, 1).offer = { lab: 1, due: 4 };
  l.cash = 5000;
  step(w, { type: "delegate", i: 1900, n: 1, m: 0 });
  expect(l.dead).toBe(false);
  expect(l.ledger.some(([, k]) => k === "grant")).toBe(true);
  expect(l.ledger.some(([, k]) => k === "counter")).toBe(false);
  l.devices[0].broken = true;
  l.cash = 10000;
  expect(legalActions(projectView(w, 0)).some(c => c.type === "repair")).toBe(true);
  step(w, { type: "delegate", i: 1900, n: 1, m: 0 });
  expect(l.devices[0].broken).toBe(true);
});

test("only active, productive staff earn counter-offers and repeated payments require work", () => {
  const w = game(), l = w.labs[0];
  step(w, { type: "grant", i: 0 });
  step(w, { type: "hire", i: 4 });
  const who = member(l.institute!, 4);
  who.weeks = 10;
  who.offer = { lab: 1, due: 4 };
  step(w);
  const delegate = () => step(w, { type: "delegate", i: 1900, n: 1, m: 0 });
  delegate();
  expect(who.offer).toBeDefined();
  step(w, { type: "open", q: 0, d: 0, m: 0 });
  expect(l.projects[0].team).toEqual([4]);
  delegate();
  expect(who.offer).toBeUndefined();
  who.offer = { lab: 1, due: w.t + 4 };
  delegate();
  expect(l.ledger.filter(([,k]) => k === "counter")).toHaveLength(1);
  who.weeks += 26;
  delegate();
  expect(l.ledger.filter(([,k]) => k === "counter")).toHaveLength(2);
});

test("the regular successor receives the historical incumbent's contract, not their offer", () => {
  const w = game(), l = w.labs[0], s = l.institute!;
  step(w, { type: "recruit", i: 1, d: 190001 });
  const previous = member(s, 1);
  w.t = yearEnd(1914) + 1;
  previous.contract = w.t + 5;
  previous.offer = { lab: 1, due: w.t + 2 };
  academicWeek(w, l, () => {});
  const next = member(s, 1);
  expect(next.id).toBe(1);
  expect(next.contract).toBe(previous.contract);
  expect(next.offer).toBeUndefined();
  expect(legalActions(projectView(w, 0))).toContainEqual({ type: "renew", i: 1 });
});

test("rivals pay for the same founding departments and kits as players", () => {
  const w = game();
  for (const l of w.labs.slice(1)) {
    const field = l.openFields![0];
    const reference = createWorld("start", 1, true, true, [field]);
    expect(l.openFields).toHaveLength(1);
    expect(projectView(w, l.id).available).toEqual(projectView(reference, 0).available);
    expect(l.devices).toEqual(reference.labs[0].devices);
    expect(operatingCost(l)).toBe(operatingCost(reference.labs[0]));
    expect(member(l.institute!, 0).specialty).toBe(field);
  }
});

test("a long handover may be clipped to the remaining weeks at the career boundary", () => {
  const w = game();
  w.t = lastWeek - 37;
  const v = projectView(w, 0);
  const c = { type: "delegate", i: 2026, m: 0 };
  expect(validateCommand(v, { ...c, n: 37 })).toBe(true);
  expect(validateCommand(v, { ...c, n: 521 })).toBe(false);
});

test("recurring investment is explicit, spaced and replayable", () => {
  const command = { type: "delegate", m: 0, i: 1920, x: 1 };
  for (const invest of [undefined, 1, 2] as const) {
    const w = createWorld("study-1", 1, true, true, [1]);
    step(w, invest ? { ...command, invest } : command);
    const buys = w.labs[0].ledger.filter(([, k]) => k === "buy");
    if (invest === 2) {
      expect(buys.length).toBeGreaterThan(1);
      for (let i = 1; i < buys.length; i++) expect(buys[i][0] - buys[i-1][0]).toBeGreaterThanOrEqual(52);
      expect(restore(serialize(w))).toEqual(w);
    } else expect(buys.length).toBeLessThanOrEqual(invest ?? 0);
  }
}, 60000);
