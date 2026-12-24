import { beforeAll, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { paceLabels, pacePhrases } from "../apps/web/src/features/pace/text";
import {
  ALL_CHORES, DEFAULT_PACE_CAP, PACE_CAPS, PACE_YEAR, burn, choreBit, methodsExtra, paceFactor,
  planRate, projectView, renewed, restore, serialize, step, validateCommand, yearAt, yearEnd,
  createWorld, member, condition, CALIBRATE_AT,
} from "../packages/engine";
import type { Command, World } from "../packages/contracts";
import { pausesTime } from "../apps/web/src/game/autosave";

let base: World;
beforeAll(() => {
  const w = createWorld("pace", 1, true, true, [0]);
  step(w, { type: "delegate", i: PACE_YEAR - 1, m: 0, x: 1 });
  step(w);
  base = w;
});
/** A career in the first weeks of 1920 with plenty of money and nothing pending. */
const late = (): World => {
  const w = structuredClone(base);
  const l = w.labs[0];
  expect(l.dead).toBe(false);
  expect(yearAt(w.t)).toBe(PACE_YEAR);
  l.cash = 900000;
  l.grants = [w.t + 500, w.t + 500];
  for (const z of l.devices) Object.assign(z, { broken: false, condition: 100 });
  for (const i of l.staff.filter(Boolean)) {
    const p = member(l.institute, i);
    p.contract = w.t + 100;
    p.motivation = 100;
    delete p.offer;
  }
  return w;
};
const hand = (m = ALL_CHORES, n: number = DEFAULT_PACE_CAP): Command => ({ type: "pace", m, n });
const own = (w: World, kind: string) =>
  w.labs[0].inbox.filter((n) => n.t === w.t && n.source === 0 && n.kind === kind);
const state = (w: World) => w.labs[0].features!.pace!;

test("the methods of the age start in 1920 and only ever add speed", () => {
  const years = Array.from({ length: 127 }, (_, i) => methodsExtra(yearEnd(1900 + i)));
  expect(years.slice(0, 21).every((x) => x === 0)).toBe(true);
  expect(years.every((x, i) => !i || x >= years[i - 1])).toBe(true);
  expect(years[126]).toBeGreaterThan(1);
});

test("a rival gains less than the player's lab in the same year", () => {
  const w = createWorld("pace", 1, true, true, [0]);
  const t = yearEnd(1970);
  expect(paceFactor(w.labs[1], t)).toBeGreaterThan(1);
  expect(paceFactor(w.labs[0], t)).toBeGreaterThan(paceFactor(w.labs[1], t));
});

test("forecasts use the same pace as the simulation, and only under the new rules", () => {
  const w = late();
  w.t = yearEnd(1950);
  const l = w.labs[0];
  const p = { team: [0], q: 0, d: 0 };
  const v = { ...projectView(w, 0), papers: [] };
  expect(v.renewed).toBe(true);
  const old = planRate({ ...v, renewed: false }, l, p, []);
  expect(planRate(v, l, p, []) / old).toBeCloseTo(paceFactor(l, w.t + 1, 0));
});

test("the command is strict and waits for 1920", () => {
  const young = createWorld("pace", 1, true, true, [0]);
  expect(validateCommand(projectView(young, 0), hand())).toBe(false);
  const w = late();
  const ok = (c: object) => validateCommand(projectView(w, 0), c as Command);
  expect(ok(hand())).toBe(true);
  expect(ok(hand(0))).toBe(true);
  for (const c of [
    hand(-1), hand(ALL_CHORES + 1), hand(1.5), hand(1, 1), { type: "pace", m: 1 },
    { ...hand(), q: 0 }, { type: "pace", m: "1", n: DEFAULT_PACE_CAP },
  ])
    expect(ok(c)).toBe(false);
  step(w, hand());
  expect(ok(hand())).toBe(false);
  expect(ok(hand(1))).toBe(true);
});

test("the team repairs a broken instrument in the same week and reports it", () => {
  const w = late();
  step(w, hand());
  w.labs[0].devices[0].broken = true;
  step(w);
  expect(w.labs[0].devices[0].broken).toBe(false);
  const [job] = state(w).recent;
  expect(job).toMatchObject({ type: "repair", t: w.t });
  expect(job.amount).toBeLessThan(0);
  expect(w.labs[0].ledger).toContainEqual([w.t, "repair", job.amount]);
  expect(state(w).now.spent).toBe(-job.amount);
});

test("a switched-off chore stays with the player", () => {
  const w = late();
  step(w, hand(ALL_CHORES - choreBit("service")));
  w.labs[0].devices[0].broken = true;
  step(w);
  expect(w.labs[0].devices[0].broken).toBe(true);
});

test("the yearly limit and the reserve stop the team, and the alarm then stays", () => {
  const w = late();
  step(w, hand(ALL_CHORES, PACE_CAPS[0]));
  const s = state(w);
  w.labs[0].features!.pace = { ...s, now: { ...s.now, spent: PACE_CAPS[0] } };
  w.labs[0].devices[0].broken = true;
  step(w);
  expect(w.labs[0].devices[0].broken).toBe(true);

  const poor = late();
  step(poor, hand());
  poor.labs[0].devices[0].broken = true;
  poor.labs[0].cash = 11 * burn(poor.labs[0]);
  step(poor);
  expect(poor.labs[0].devices[0].broken).toBe(true);
});

test("worn instruments are calibrated, contracts renewed, offers answered, grants filed", () => {
  const w = late();
  const l = w.labs[0];
  if (l.staff.length < 2) {
    step(w, { type: "hire", i: 1 });
  }
  const i = l.staff[1];
  step(w, hand());
  l.devices[0].condition = CALIBRATE_AT - 5;
  const person = member(l.institute, i);
  person.contract = w.t + 9;
  person.offer = { lab: 1, due: w.t + 4 };
  l.grants[0] = w.t;
  step(w);
  expect(condition(l.devices[0])).toBeGreaterThan(CALIBRATE_AT);
  expect(person.offer).toBeUndefined();
  expect(person.contract).toBeGreaterThan(w.t + 100);
  expect(l.grants[0]).toBeGreaterThan(w.t);
  expect(state(w).now.jobs.slice(0, 4)).toEqual([1, 1, 1, 1]);
  // The contract alarm of this week was settled, so nothing stops time.
  expect(own(w, "contract")).toEqual([]);
});

test("a new year closes the team's book and announces it", () => {
  const w = late();
  step(w, hand());
  w.labs[0].devices[0].broken = true;
  step(w);
  const spent = state(w).now.spent;
  w.t = yearEnd(PACE_YEAR);
  step(w);
  expect(own(w, "teamYear")).toHaveLength(1);
  expect(state(w).last).toMatchObject({ year: PACE_YEAR, spent });
  expect(state(w).now.year).toBe(PACE_YEAR + 1);
});

test("a career with a team replays to the same state", () => {
  const w = structuredClone(base);
  step(w, hand());
  for (let i = 0; i < 80 && !w.labs[0].dead; i++) step(w);
  step(w, hand(3, PACE_CAPS[1]));
  const again = restore(serialize(w));
  expect(again.labs[0].features).toEqual(w.labs[0].features);
  expect(again.labs[0].cash).toBe(w.labs[0].cash);
});

test("careers played under the old rules keep their pace and their chores", () => {
  const w = late();
  w.renewalStart = Infinity;
  expect(renewed(w)).toBe(false);
  expect(validateCommand(projectView(w, 0), hand())).toBe(false);
});

test("established labs pause for decisions and prizes, not for routine", () => {
  const w = late();
  const v = projectView(w, 0);
  const news = (kind: string, score: number, source = 0) => ({ kind, score, source });
  for (const kind of ["published", "joint", "raceLoss", "raceWin"])
    expect(pausesTime(news(kind, 94), v)).toBe(false);
  for (const [kind, score] of [["priority", 92], ["prize", 95], ["historic", 94], ["era", 85], ["anything", 90]] as const)
    expect(pausesTime(news(kind, score), v)).toBe(true);
  const early = { ...v, t: 200 };
  expect(pausesTime(news("published", 91), early)).toBe(true);
  expect(pausesTime(news("era", 85), early)).toBe(false);
  expect(pausesTime(news("published", 91), { ...v, renewed: false })).toBe(true);
});

test("a rejection waits until somebody is free to take it up", () => {
  const w = late();
  const v = projectView(w, 0);
  const busy = v.lab.projects[0];
  const rejected = { kind: "rejected", score: 95, source: 0 };
  const lab = (team: number[]) => ({ ...v.lab, projects: [{ ...busy, status: "active", team }] });
  expect(pausesTime(rejected, { ...v, lab: lab(v.lab.staff) })).toBe(false);
  expect(pausesTime(rejected, { ...v, lab: lab([]) })).toBe(true);
});

test("every text of the feature exists in all seven languages", () => {
  const files = ["index.tsx", "TeamRoster.tsx"].map((f) =>
    readFileSync("apps/web/src/features/pace/" + f, "utf8"),
  );
  const pairs = [
    ...files.flatMap((s) => [...s.matchAll(/"([^"\n|]+\|[^"\n|]+)"/g)].map((m) => m[1])),
    ...Object.values(paceLabels),
  ];
  expect(pairs.length).toBeGreaterThan(30);
  for (const pair of pairs) {
    const [tr, en, ...rest] = pair.split("|");
    expect(tr && en && !rest.length, pair).toBe(true);
    for (const [lang, table] of Object.entries(pacePhrases)) expect(table[en], `${lang}: ${en}`).toBeTruthy();
  }
});
