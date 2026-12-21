import { test, expect } from "vitest";
import { milestones } from "../apps/web/src/game/milestonesUI";
import { createWorld, projectView } from "../packages/engine";
import { boardFor } from "../apps/web/src/ui/grafik/routes";
import { spriteStates } from "../apps/web/src/game/selectors";
test("news cards only use arrivals and the cash threshold is crossed once", () => {
  const before = projectView(createWorld(), 0);
  const v = structuredClone(before);
  v.lab.cash = 1;
  v.t++;
  const message = {
    id: 99999,
    kind: "prize",
    q: -1,
    source: v.lab.id,
    score: 100,
    t: v.t,
    arrival: v.t + 2,
  };
  v.lab.inbox.push(message);
  expect(milestones(before, v).map((e) => e.kind)).toEqual(["OlayNakit"]);
  expect(milestones(v, v)).toEqual([]);
  message.arrival = v.t;
  expect(milestones(before, v).map((e) => e.kind)).toEqual([
    "OlayNakit",
    "OlayKarar",
  ]);
});
test("the route and selected device retain their meaning", () => {
  expect(boardFor("/research/new/42")).toBe("Arastirma");
  expect(boardFor("/research/42")).toBe("Proje");
  expect(boardFor("/system/manual")).toBe("Panel");
  const v = projectView(createWorld(), 0);
  const d = v.lab.devices[0];
  d.serviced = v.t;
  d.epoch = 1;
  d.condition = 100;
  expect(spriteStates(v)[0]).toBe("kalibrasyon");
  d.broken = true;
  expect(spriteStates(v)[0]).toBe("ariza");
});

test("later publications trigger the same publication event as the first", () => {
  const before = projectView(createWorld(), 0);
  const after = structuredClone(before);
  after.t += 2;
  for (const q of [0, 1]) {
    const t = before.t + q + 1;
    after.papers.push({ q, t, a: after.lab.id, j: 0, p: 0.001, groups: 1, refs: [], verification: false });
    after.lab.inbox.push({ id: 1000 + q, source: after.lab.id, kind: "published", q, score: 91, t, arrival: t });
  }
  expect(milestones(before, after)).toEqual([
    { kind: "OlayKabul", first: true, news: after.lab.inbox.at(-2) },
    { kind: "OlayKabul", first: false, news: after.lab.inbox.at(-1) },
  ]);
});
