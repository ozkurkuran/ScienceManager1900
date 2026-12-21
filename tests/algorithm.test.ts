import { expect, test } from "vitest";
import {
  createWorld,
  evidence,
  investment,
  legalActions,
  member,
  planRate,
  plannedWeeks,
  projectView,
  restore,
  serialize,
  serviceFee,
  step,
  validateCommand,
} from "../packages/engine";
import { pendingDecisions } from "../apps/web/src/game/selectors";
import { b } from "../packages/content";

function career(field = 0) {
  const w = createWorld("invest" + field, 1, true, true, [field]);
  return w;
}
function project() {
  const w = career();
  step(
    w,
    legalActions(projectView(w, 0)).find(
      (a) => a.type === "open" && a.d! >= 0,
    )!,
  );
  const l = w.labs[0];
  return { w, l, p: l.projects[0] };
}

test("blind readings strengthen evidence in either direction without inventing groups", () => {
  const r = { g: "lab", s: 0.3, y: 0.8, t: 1 };
  const blind = { ...r, blind: true as const };
  expect(evidence([blind]).p).toBeGreaterThan(evidence([r]).p);
  expect(evidence([{ ...blind, y: 0.2 }]).p).toBeLessThan(
    evidence([{ ...r, y: 0.2 }]).p,
  );
  expect(evidence([blind, blind]).groups).toBe(1);
});
test("blind evidence only applies to local readings", () => {
    const { w, l, p } = project();
    const play = (type: string) =>
      step(
        w,
        legalActions(projectView(w, 0)).find((a) => a.type === type)!,
      );
    play("blind");
    play("shared");
    expect(p.data[0].blind).toBeUndefined();
    for (let t = 0; t < 100 && p.data.length < 2; t++) {
      if (l.devices[p.d].broken) play("repair");
      step(w);
    }
    expect(p.data.length).toBeGreaterThan(1);
    expect(!!p.data[1].blind).toBe(true);
    expect(restore(serialize(w))).toEqual(w);
});
test("device investment needs funds, a matching field and additional coverage", () => {
  const w = career(2),
    v = projectView(w, 0);
  const actions = legalActions(v);
  expect(investment(v, actions, 0, 1)).toBeUndefined();
  v.lab.cash = 1e6;
  const rich = legalActions(v);
  const purchase = investment(v, rich, 3, 1)!;
  expect(purchase?.type).toBe("buy");
  expect(investment(v, rich, 1, 1)).toBeUndefined();
  expect(investment({ ...v, available: [] }, rich, 0, 1)).toBeUndefined();
});
test("only authorized delegations invest, at most once per handover, and replay", () => {
  for (const allowed of [false, true]) {
    const w = career(3),
      l = w.labs[0],
      count = l.devices.length;
    const c = {
      type: "delegate",
      m: 0,
      x: 1,
      n: 10,
      i: 1920,
      ...(allowed ? { invest: 1 as const } : {}),
    };
    expect(validateCommand(projectView(w, 0), { ...c, invest: 3 as 1 })).toBe(
      false,
    );
    for (let i = 0; i < 20 && l.devices.length === count; i++) step(w, c);
    expect(l.devices.length).toBe(count + Number(allowed));
    expect(restore(serialize(w))).toEqual(w);
  }
});
test("warranty covers the final week and free repair matches the decision and ledger", () => {
  const w = career(),
    l = w.labs[0],
    z = l.devices[0];
  z.broken = true;
  z.warranty = w.t;
  const v = projectView(w, 0);
  const repair = pendingDecisions(v, legalActions(v))
    .find((x) => x.id === "broken-0")!
    .options.find((o) => o.id === "repair")!;
  expect(repair.cost).toBe(0);
  expect(serviceFee(z, w.t + 1)).toBe(b.repair);
  const cash = l.cash;
  step(w, repair.command!);
  expect(l.cash).toBe(cash);
  expect(z.broken).toBe(false);
});
test("current estimate responds to fatigue and motivation without changing initial plan", () => {
  const { w, l, p } = project();
  const person = member(l.institute!, p.team[0]);
  const rate = () => planRate(w, l, p, []);
  const initial = w.timeline![0].estimates[p.q];
  const fresh = rate();
  person.fatigue = 100;
  expect(rate()).toBeCloseTo(fresh * 0.85);
  person.motivation = 0;
  expect(rate()).toBeCloseTo(fresh * 0.85 * 0.9);
  const weeks = (r: number) => plannedWeeks(true, p.q, p.m, p.team, r, 10);
  expect(weeks(rate())).toBeGreaterThan(weeks(fresh));
  expect(w.timeline![0].estimates[p.q]).toBe(initial);
  person.fatigue = 0;
  person.motivation = 100;
  expect(rate()).toBeCloseTo(fresh);
});
