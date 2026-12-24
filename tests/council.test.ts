import { milestone } from "../apps/web/src/game/milestones";
import { test, expect } from "vitest";
import {
  createWorld,
  projectView,
  legalActions,
  step,
  restore,
  serialize,
  yearEnd,
  quote,
  councilRate,
  serviceFee,
  traceFactor,
  dispute,
  jury,
} from "../packages/engine";
import { futureStart, pilot } from "../packages/content";
import pack from "../packages/content/dossiers.json";
import type { Paper, Command } from "../packages/contracts";
function game() {
  const w = createWorld("council", 1, true, true, [0]);
  const l = w.labs[0];
  const view = () => projectView(w, 0);
  const choices = () => legalActions(view());
  const play = (type: string, params: Partial<Command> = {}) => {
    const action = choices().find(
      (c) =>
        c.type === type &&
        Object.entries(params).every(
          ([k, val]) => c[k as keyof Command] === val,
        ),
    );
    expect(action, type).toBeDefined();
    step(w, action!);
    return action!;
  };
  return { w, l, view, play, choices };
}
test("source files, supplement and scenario coverage", () => {
  const keys = new Set(pilot.map((p) => p.key));
  expect(Object.keys(pack.dossiers).every((k) => keys.has(k))).toBe(true);
  expect(
    pilot.slice(0, futureStart).filter((p) => !(p.key in pack.dossiers)).map((p) => p.key),
  ).toEqual(["BIO1976_0", "BIO1976_1"]);
  expect(Object.values(pack.dossiers).filter(d => !d.url)).toHaveLength(10);
  for (const d of Object.values(pack.dossiers)) {
    if (d.url) expect(d.url).toMatch(/^https?:\/\//);
    else expect(pack.references.some(r => r.related && r.url === d.relatedUrl)).toBe(true);
    expect(d.contribution).toBeTruthy();
    expect(d.publication).toBeTruthy();
  }
  expect(new Set(pack.physics.map((x) => x.id)).size).toBe(24);
  expect(
    pack.physics.every((x) => x.scores.length === 14 && x.headline && x.body),
  ).toBe(true);
  for (const row of pack.scenarios)
    expect(milestone(row.id).split("|")).toHaveLength(2);
  expect(new Set(pack.references.map((x) => x.id)).size).toBe(61);
  for (const ref of pack.references)
    expect(new URL(ref.url).protocol).toMatch(/^https?:$/);
  expect(new Set(pack.scenarios.map((x) => x.id)).size).toBe(132);
});
test("bridge, mentoring, graduation and compute survive replay", () => {
  const { w, l, play, view } = game();
  const q = play("bridge").q!;
  expect(view().available).toContain(q);
  play("open");
  play("student");
  play("guest");
  play("relocation");
  play("allocate");
  play("capacity");
  expect(councilRate(l, l.projects[0], 1)).toBeCloseTo(1.188);
  play("returnGuest");
  play("releaseCpu");
  for (let i = 0; i < 26; i++) step(w);
  play("place", { d: 1 });
  expect(l.council?.students?.[0].dest).toBe(1);
  expect(restore(serialize(w))).toEqual(w);
});
test("supplier lead times, warranty, service rights and certificate", () => {
  const { w, l, play, choices } = game();
  const n = l.devices.length;
  const cmd = play("orderDevice", { d: 2 });
  expect(l.devices.length).toBe(n);
  expect(choices().some((c) => c.type === "orderDevice")).toBe(false);
  step(w);
  const z = l.devices[n];
  expect(z.model).toBe(cmd.i);
  expect(serviceFee(z, w.t)).toBe(0);
  play("calibrate", { d: n });
  expect(z.visits).toBe(1);
  play("reference", { d: n });
  play("interlab", { d: n, i: 2 });
  expect(traceFactor(z)).toBeCloseTo(0.855);
  expect(serviceFee({ ...z, broken: true }, 2)).toBe(0);
  expect(serviceFee({ ...z, broken: true }, 60)).toBeGreaterThan(0);
  expect(restore(serialize(w))).toEqual(w);
  expect(quote(l, w.t, z.model, 0).price).toBeLessThan(
    quote(l, w.t, z.model, 2).price,
  );
});
test("disclosure and observations determine appeals, nominations and deposits are unique", () => {
  const { w, l, play, view, choices } = game();
  const q = play("open").q!;
  const p = l.projects[0];
  p.status = "published";
  p.announced = 3;
  p.data.push({ g: "own", t: 1, s: 1, y: 1 });
  w.t = 12;
  const rival: Paper = {
    a: 1,
    q,
    t: 4,
    p: 1,
    priority: true,
    j: 0,
    refs: [],
    groups: 2,
    verification: false,
  };
  w.labs[1].projects.push({ ...p, data: [{ g: "rival", t: 2, s: 1, y: 1 }] });
  w.papers.push(rival, {
    ...rival,
    a: 0,
    j: 1,
    priority: undefined,
    t: 6,
    authors: [0],
  });
  expect(dispute(view(), q)?.won).toBe(true);
  play("appeal");
  play("deposit");
  play("software");
  play("nominate", { i: 0 });
  expect(
    choices().some((x) =>
      ["appeal", "nominate", "deposit", "software"].includes(x.type),
    ),
  ).toBe(false);
  w.t = yearEnd(1900);
  expect(jury(w).find((x) => x.lab === 0)?.q).toBe(q);
});
