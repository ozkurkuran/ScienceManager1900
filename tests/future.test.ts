import { expect, test } from "vitest";
import data from "../packages/content/dossiers.json";
import { outcome } from "../apps/web/src/game/future";

test("every study can advance and both approaches have a niche", () => {
  let pilots = 0,
    partnerships = 0,
    cheaperPilot = 0,
    cheaperPartner = 0;
  const costs = new Map<string, number[]>();
  for (const r of data.scenarios) {
    const p = outcome(r, "pilot"),
      c = outcome(r, "partner");
    expect(p.success || c.success, r.id).toBe(true);
    expect(outcome(r, "wait")).toMatchObject({ cost: 0, success: false });
    if (!c.success) pilots++;
    if (!p.success) partnerships++;
    if (p.success && c.success) {
      if (p.cost < c.cost) cheaperPilot++;
      if (c.cost < p.cost) cheaperPartner++;
    }
    const field = r.id.slice(0, 3);
    const best = Math.min(
      p.success ? p.cost : Infinity,
      c.success ? c.cost : Infinity,
    );
    costs.set(field, [...(costs.get(field) ?? []), best]);
  }
  expect(Math.min(pilots, partnerships)).toBeGreaterThan(20);
  expect(Math.min(cheaperPilot, cheaperPartner)).toBeGreaterThan(0);
  for (const group of costs.values()) {
    expect(
      group
        .sort((a, b) => a - b)
        .slice(0, 5)
        .reduce((a, b) => a + b, 0),
    ).toBeLessThanOrEqual(30);
  }
});
