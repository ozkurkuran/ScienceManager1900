import { expect, test } from "vitest";
import {
  createWorld,
  legalActions,
  member,
  OPS,
  projectView,
  restore,
  serialize,
  step,
  validateCommand,
} from "../packages/engine";
import type { Command, World } from "../packages/contracts";

const career = () => {
  const w = createWorld("ops", 1, true, true, [0]);
  return w;
};
const view = (w: World) => projectView(w, 0);
const actions = (w: World) => legalActions(view(w));
const has = (w: World, c: Command) =>
  actions(w).some(
    (k) =>
      Object.keys(k).length === Object.keys(c).length &&
      Object.entries(k).every(([key, x]) => c[key as keyof Command] === x),
  );
const play = (w: World, c: Command) => {
  expect(validateCommand(view(w), c)).toBe(true);
  step(w, c);
};
const weeks = (w: World, n: number) => {
  for (let i = 0; i < n; i++) step(w);
};
const openFirst = (w: World) => {
  const c = actions(w).find((k) => k.type === "open" && k.d! >= 0)!;
  play(w, c);
  return w.labs[0].projects.find((p) => p.q === c.q)!;
};
const hire = (w: World) => {
  play(w, { type: "hire", i: 1 });
  return member(w.labs[0].institute!, 1);
};

test("operations careers survive a save and reload", () => {
  const w = career();
  openFirst(w);
  hire(w);
  weeks(w, 10);
  const saved = serialize(w);
  expect(JSON.parse(saved).operations).toBe(1);
  const back = restore(saved);
  expect(back.operations).toBe(1);
  expect(serialize(back)).toBe(saved);
  const forged = JSON.parse(saved);
  forged.operations = 2;
  expect(() => restore(JSON.stringify(forged))).toThrow();
});

test("a paused project costs nothing, gathers nothing and can resume", () => {
  const w = career();
  const p = openFirst(w);
  play(w, { type: "pause", q: p.q });
  expect(p.status).toBe("paused");
  const data = p.data.length,
    effort = p.effort,
    runs = w.labs[0].ledger.filter((r) => r[1] === "run").length;
  weeks(w, 6);
  expect(p.data.length).toBe(data);
  expect(p.effort).toBe(effort);
  expect(w.labs[0].ledger.filter((r) => r[1] === "run").length).toBe(runs);
  expect(has(w, { type: "pause", q: p.q })).toBe(false);
  play(w, { type: "resume", q: p.q });
  expect(p.status).toBe("active");
  step(w);
  expect(w.labs[0].ledger.filter((r) => r[1] === "run").length).toBe(runs + 1);
});

test("postponed proposals return after eight weeks; declined ones stay away", () => {
  const w = career();
  const [first, second] = view(w).available;
  play(w, { type: "postpone", q: first });
  play(w, { type: "decline", q: second });
  expect(view(w).available).not.toContain(first);
  expect(view(w).available).not.toContain(second);
  weeks(w, OPS.postponeWeeks);
  expect(view(w).available).toContain(first);
  expect(view(w).available).not.toContain(second);
  expect(has(w, { type: "decline", q: second })).toBe(false);
});

test("devices wear with use and recover through service", () => {
  const w = career();
  const p = openFirst(w);
  const z = w.labs[0].devices[p.d];
  expect(z.condition).toBeUndefined(); // Starting kit: assumed new.
  weeks(w, 5);
  const used = w.labs[0].ledger.filter((r) => r[1] === "run").length;
  expect(z.condition).toBe(100 - used * OPS.wearPerWeek);
  z.broken = false; // This seed's first device may break on its own.
  play(w, { type: "calibrate", d: p.d });
  expect(z.condition).toBe(100);
  expect(z.serviced).toBe(w.t);
  z.condition = 20;
  z.broken = true;
  play(w, { type: "repair", d: p.d });
  expect(z.condition).toBe(OPS.repairedCondition);
});

test("hired researchers sign a contract that can be renewed in its last weeks", () => {
  const w = career();
  const person = hire(w);
  expect(person.contract).toBe(w.t + OPS.contractWeeks);
  expect(person.motivation).toBe(OPS.hireMotivation);
  expect(has(w, { type: "renew", i: 1 })).toBe(false);
  w.t = person.contract! - OPS.renewalWindow;
  expect(has(w, { type: "renew", i: 1 })).toBe(true);
  const cash = w.labs[0].cash,
    end = person.contract!;
  play(w, { type: "renew", i: 1 });
  expect(person.contract).toBe(end + OPS.contractWeeks);
  expect(w.labs[0].ledger.some((r) => r[1] === "renew")).toBe(true);
  expect(w.labs[0].cash).toBeLessThan(cash);
});

test("a contract that runs out without renewal ends the post", () => {
  const w = career();
  const person = hire(w);
  w.t = person.contract! - 1;
  step(w);
  expect(w.labs[0].staff).not.toContain(1);
  expect(w.labs[0].inbox.some((e) => e.kind === "left")).toBe(true);
});

test("idle researchers lose motivation and tired ones work slower", () => {
  const w = career();
  const person = hire(w);
  weeks(w, 3);
  expect(person.motivation).toBe(OPS.hireMotivation - 3);
  expect(person.fatigue).toBe(0);
  const p = openFirst(w);
  play(w, { type: "assign", q: p.q, i: 1 - p.team[0] });
  w.labs[0].devices[p.d].broken = false;
  step(w);
  expect(person.fatigue).toBe(3);
});

test("unhappy researchers draw rival offers that can be countered or accepted", () => {
  const w = career();
  // The rule of older careers; rescue.test.ts covers the lasting agreement.
  w.renewalStart = Infinity;
  const person = hire(w);
  person.motivation = 0;
  for (let i = 0; i < 40 && !person.offer; i++) step(w);
  expect(person.offer).toBeDefined();
  expect(person.offer!.lab).toBeGreaterThan(0);
  expect(has(w, { type: "counter", i: 1 })).toBe(true);
  play(w, { type: "counter", i: 1 });
  expect(person.offer).toBeUndefined();
  expect(person.motivation).toBe(15);
  expect(w.labs[0].ledger.some((r) => r[1] === "counter")).toBe(true);

  person.motivation = 0;
  for (let i = 0; i < 40 && !person.offer; i++) step(w);
  play(w, { type: "release", i: 1 });
  expect(w.labs[0].staff).not.toContain(1);
});

test("an unanswered offer is accepted when it lapses and the project pauses", () => {
  const w = career();
  const person = hire(w);
  const p = openFirst(w);
  p.team = [1];
  person.motivation = 0;
  for (let i = 0; i < 40 && !person.offer; i++) step(w);
  w.t = person.offer!.due - 1;
  step(w);
  expect(w.labs[0].staff).not.toContain(1);
  expect(p.status).toBe("paused");
});

test("the delegated manager keeps researchers whose contract is ending", () => {
  const w = career();
  const person = hire(w);
  w.t = person.contract! - OPS.renewalWindow;
  const end = person.contract!;
  const p = openFirst(w);
  if (!p.team.includes(1)) play(w, { type: "assign", q: p.q, i: 1 });
  play(w, { type: "delegate", i: 1940, m: 0, n: 8 });
  expect(person.contract).toBe(end + OPS.contractWeeks);
});

test("projects record what they spend", () => {
  const w = career();
  const p = openFirst(w);
  const setup = p.spent!;
  expect(setup).toBeGreaterThanOrEqual(0);
  w.labs[0].devices[p.d].broken = false;
  step(w);
  expect(p.spent! - setup).toBe(
    -w.labs[0].ledger.filter((r) => r[1] === "run").reduce((s, r) => s + (r[2] as number), 0),
  );
});

test("a running project can move to another device or method", () => {
  const w = career();
  const p = openFirst(w);
  const retool = actions(w).filter((c) => c.type === "retool" && c.q === p.q);
  expect(retool.length).toBeGreaterThan(0);
  const c = retool.find((k) => k.m !== p.m) ?? retool[0];
  p.effort = 500;
  play(w, c);
  expect([p.d, p.m]).toEqual([c.d, c.m]);
  expect(p.effort).toBe(0);
  expect(has(w, { type: "retool", q: p.q, d: c.d, m: c.m })).toBe(false);
  expect(actions(createWorld()).some((k) => k.type === "retool")).toBe(false);
});

test("any team member can be made lead author before submission", () => {
  const w = career();
  hire(w);
  const p = openFirst(w);
  play(w, { type: "assign", q: p.q, i: 1 - p.team[0] });
  const [first, second] = p.team;
  play(w, { type: "lead", q: p.q, i: second });
  expect(p.team).toEqual([second, first]);
  expect(has(w, { type: "lead", q: p.q, i: second })).toBe(false);
  expect(has(w, { type: "lead", q: p.q, i: first })).toBe(true);
});
