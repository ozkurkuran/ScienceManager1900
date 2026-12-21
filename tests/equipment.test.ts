import { facilities } from "../packages/content/routes";
import { expect, test } from "vitest";
import { disciplines, pilot, b } from "../packages/content";
import {
  companies,
  nominal,
  equipment,
  equipmentIds,
  profiles,
  specifications,
} from "../packages/content/equipment";
import { deviceName } from "../packages/content/instruments";
import {
  historicalProfiles,
  createWorld,
  projectView,
  legalActions,
  validateCommand,
  step,
  serialize,
  restore,
  marketInventory,
  deviceCost,
  deviceSigma,
  breakRate,
  fits,
  yearEnd,
} from "../packages/engine";
import { marketModels, suitableDevices } from "../apps/web/src/game/selectors";

test("EQU records have stable links, playable channels and period gates", () => {
  const lab = createWorld("dates", 1, true, true).labs[0];
  expect(equipmentIds).toHaveLength(132);
  expect(Object.keys(profiles)).toHaveLength(20);
  expect(Object.keys(companies)).toHaveLength(150);
  for (const [id, amount] of Object.entries(nominal)) {
    const text = equipment[+id]!.detail;
    expect(text.replace(",00 USD", " USD")).toContain(
      amount!.toLocaleString("tr-TR", {
        minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      }) + " USD",
    );
  }
  const tools = [...equipmentIds,...facilities.map(x=>x.model)];
  for (const t of pilot) {
    expect(
      tools.some((i) =>
        fits(i, t.mode, t.key.slice(0, 3), 0, pilot.indexOf(t)),
      ),
      t.key,
    ).toBe(true);
  }
  for (const field of disciplines) {
    expect(
      equipmentIds.filter((i) => equipment[i]!.areas.includes(field)).length,
    ).toBeGreaterThanOrEqual(10);
  }
  for (const i of equipmentIds) {
    const e = equipment[i]!;
    expect(deviceName(i).split("|")).toHaveLength(2);
    expect(deviceCost(i, lab, e.year)).toBeGreaterThan(0);
    expect(deviceSigma(lab, i)).toBeGreaterThan(0);
    expect(deviceSigma(lab, i)).toBeLessThan(0.62);
    expect(marketInventory(lab, Math.max(e.year, 1900), true)).toContain(i);
    if (e.year > 1900)
      expect(marketInventory(lab, e.year - 1, true)).not.toContain(i);
    for (const id of e.companies)
      expect(companies[id].year).toBeLessThanOrEqual(e.year);
    for (const field of e.areas) {
      expect(disciplines).toContain(field);
      const topics = pilot.flatMap((t, q) =>
        t.key.startsWith(field) ? [q] : [],
      );
      expect(topics.length).toBeGreaterThan(0);
      expect(
        topics.some((q) => fits(i, pilot[q].mode, field, 0, q)),
        e.ref + " " + field,
      ).toBe(true);
    }
  }
});

test("one Zeiss instrument works across departments, with actual topic checks and deterministic replay", () => {
  const w = createWorld("Zeiss", 1, true, true, [1, 3]);
  const v = projectView(w, 0);
  const i = 180008;
  expect(marketModels(v)).toContain(i);
  expect(
    marketModels(
      projectView(createWorld("other", 1, true, true, [4]), 0),
    ),
  ).not.toContain(i);
  expect(legalActions(v)).toContainEqual({ type: "prototype", i });
  const cash = v.lab.cash;
  step(w, { type: "buy", i });
  const after = projectView(w, 0);
  const d = after.lab.devices.length - 1;
  expect(after.lab.cash).toBe(cash - deviceCost(i, v.lab, 1900));
  expect(suitableDevices(after, 3, 0)).toContain(d);
  expect(suitableDevices(after, 9, 0)).toContain(d);
  expect(suitableDevices(after, 8, 0)).not.toContain(d);
  expect(validateCommand(after, { type: "draft", q: 8, d, m: 0 })).toBe(false);
  expect(validateCommand(after, { type: "draft", q: 9, d, m: 0 })).toBe(true);
  step(w, { type: "open", q: 9, d, m: 0 });
  step(w);
  expect(restore(serialize(w))).toEqual(w);
});

test("COM price, innovation and reliability influence the offer without changing old models", () => {
  const lab = createWorld("COM", 1, true, true).labs[0];
  const i = 180008;
  const model = equipment[i]!;
  const c = model.offer!;
  const t = model.cost / 100;
  expect(specifications.get(i)!.cost).toBe(
    Math.round((95 + 390 * t + 850 * t ** 3) * (1 + (c.price - 60) / 200)) *
      100,
  );
  expect(deviceSigma(lab, i)).toBe(
    Math.round((0.61 - 0.16 * t - (c.precision - 75) / 1000) * 100) / 100,
  );
  expect(breakRate(lab, i)).toBeCloseTo(
    b.breakRate *
      Math.max(0.5, (model.upkeep * (1 + (85 - c.service) / 100)) / 58),
  );
  const v = projectView(createWorld("dates", 1, true, true, [3]), 0);
  expect(marketModels(v)).not.toContain(196111);
  expect(marketModels({ ...v, t: yearEnd(1972) })).toContain(196111);
  expect(
    fits(
      196111,
      2,
      "MED",
      0,
      pilot.findIndex((t) => t.key === "MED1961_0"),
    ),
  ).toBe(true);
  expect(
    fits(
      196111,
      2,
      "MED",
      0,
      pilot.findIndex((t) => t.key === "MED1961_1"),
    ),
  ).toBe(false);
});

test("hiring a nanoscientist opens the microscope market and a compatible project", () => {
  const w = createWorld("expansion", 1, true, true, [0]);
  const i = 180008;
  const before = projectView(w, 0);
  expect(marketModels(before)).not.toContain(i);
  expect(validateCommand(before, { type: "buy", i })).toBe(false);
  const id = historicalProfiles.find(
    (p) => p.source === "NAN" && p.start === 1900,
  )!.id;
  step(
    w,
    legalActions(before).find((c) => c.type === "recruit" && c.d === id)!,
  );
  expect(marketModels(projectView(w, 0))).toContain(i);
  step(w, { type: "buy", i });
  const v = projectView(w, 0);
  const q = v.available.find((q) => pilot[q].key === "NAN1900_01")!;
  const d = v.lab.devices.findIndex((z) => z.model === i);
  expect(suitableDevices(v, q, 0)).toContain(d);
  step(w, { type: "open", q, d, m: 0 });
  expect(restore(serialize(w))).toEqual(w);
});

test("history is separate from fictional offer parameters", () => {
  for (const c of Object.values(companies))
    expect(Object.keys(c).sort()).toEqual(["date", "label", "ref", "sector", "sources", "year"]);
  for (const i of equipmentIds) {
    const e = equipment[i]!;
    expect(e.detail.length).toBeGreaterThan(20);
    expect(Boolean(e.offer)).toBe(Boolean(e.companies.length));
    expect(e).not.toHaveProperty("risk");
    if (i >= 199100)
      expect(deviceName(i)).not.toMatch(/Microsoft|Kinect|NVIDIA|Google|Illumina|ABI Prism|ASML/i);
  }
});
