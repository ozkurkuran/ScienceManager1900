import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createWorld, projectView, step } from "../packages/engine";
import { b } from "../packages/content";
import type { Reading } from "../packages/contracts";
import {
  channelOf,
  evidenceLevel,
  likelihood,
  newsByArrival,
  pendingDecisions,
  researchIssues,
  runway,
} from "../apps/web/src/game/selectors";
import { legalActions } from "../packages/engine";
import { messages } from "../apps/web/src/messages";

const UI_DIR = "apps/web/src";
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.(tsx?|css)$/.test(f) ? [p] : [];
  });
}
const reading = (g: string, y: number, t = 0): Reading => ({ g, y, s: 0.3, t });

describe("rule 1: evidence is a qualitative ladder", () => {
  test("too few readings are insufficient", () => {
    expect(evidenceLevel([])).toBe("insufficient");
    expect(evidenceLevel([reading("a", 1)])).toBe("insufficient");
  });
  test("evidence can go down as new data arrive", () => {
    const good = [reading("a", 1), reading("a", 1.1), reading("b", 0.95), reading("b", 1)];
    const up = evidenceLevel(good);
    expect(["strong", "preliminary", "reproducible"]).toContain(up);
    const worse = [...good, reading("c", -0.6), reading("c", -0.8), reading("d", -0.7)];
    const order = ["contradicts", "insufficient", "inconclusive", "preliminary", "strong", "reproducible"];
    expect(order.indexOf(evidenceLevel(worse))).toBeLessThan(order.indexOf(up));
  });
  test("data against the hypothesis are a side state", () => {
    expect(evidenceLevel([reading("a", -1), reading("b", -1), reading("c", -1)])).toBe("contradicts");
  });
  test("no UI string contains a percentage", () => {
    for (const [key, pair] of Object.entries(messages))
      for (const s of pair) expect(s, key).not.toMatch(/%/);
  });
  test("no component formats a percentage", () => {
    for (const f of sources(UI_DIR).filter((f) => f.endsWith(".tsx")))
      expect(readFileSync(f, "utf8"), f).not.toMatch(/["'`]\s*%|%\s*["'`]|\* 100\)/);
  });
});

describe("rules 2 and 3: the UI reads only the projection", () => {
  test("UI modules never touch the true world state", () => {
    const forbidden = /\b(createWorld|serialize|restore|truth|autoWeek|decideAI)\b|\bstep\(|\bWorld\b|(?<!demo)\.labs\[|\bw\.labs\b/;
    for (const f of sources(UI_DIR).filter((f) => /\.tsx?$/.test(f) && !f.endsWith("messages.ts")))
      expect(readFileSync(f, "utf8"), f).not.toMatch(forbidden);
  });
});

describe("rule 4: news has two dates and a channel", () => {
  test("ordering is by arrival date, not event date", () => {
    const v = projectView(createWorld(), 0);
    const view = {
      ...v,
      lab: {
        ...v.lab,
        inbox: [
          { id: 1, t: 5, arrival: 7, source: 1, kind: "published", q: 0, score: 50 },
          { id: 2, t: 6, arrival: 6, source: 0, kind: "reading", q: 0, score: 50 },
        ],
      },
    };
    expect(newsByArrival(view).map((n) => n.id)).toEqual([1, 2]);
    expect(channelOf(view, view.lab.inbox[0])).toBe("journal");
    expect(channelOf(view, view.lab.inbox[1])).toBe("internal");
  });
});

describe("rule 6: invalid setups explain themselves", () => {
  test("missing staff and an existing project are blockers with fixes", () => {
    const w = createWorld();
    step(w, { type: "open", q: 0, d: 0, m: 0 });
    const v = projectView(w, 0);
    const other = v.available.find((q) => q !== 0)!;
    const issues = researchIssues(v, other, 0, null);
    expect(issues.find((x) => x.reason === "noFreeStaff")?.fix).toBe("hire");
    expect(issues.every((x) => x.kind === "warning" || !!x.fix)).toBe(true);
    // A started topic only says so: device or staff checks would mislead.
    expect(researchIssues(v, 0, 1, 0)).toEqual([
      { kind: "blocker", reason: "alreadyStarted", fix: "openProject" },
    ]);
  });
});

describe("rule 7: consequences are qualitative and previewed", () => {
  test("likelihood uses words, not numbers", () => {
    expect(likelihood(0.9)).toBe("likely");
    expect(likelihood(0.5)).toBe("uncertain");
    expect(likelihood(0.1)).toBe("unlikely");
  });
  test("runway is cash over weekly outflow", () => {
    expect(runway(31_000, 1_000)).toBe(31);
    expect(runway(31_000, 0)).toBeNull();
  });
  test("a broken device becomes a decision with costed options", () => {
    const w = createWorld();
    const v0 = projectView(w, 0);
    const view = {
      ...v0,
      lab: { ...v0.lab, devices: v0.lab.devices.map((z, i) => ({ ...z, broken: i === 0 })) },
    };
    const d = pendingDecisions(view, legalActions(view)).find((x) => x.kind === "broken");
    expect(d?.options.find((o) => o.id === "repair")?.cost).toBe(b.repair);
  });
});

describe("rule 11: every string exists in TR and EN", () => {
  test("both languages are present with the same placeholders", () => {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [key, [tr, en]] of Object.entries(messages)) {
      expect(tr.length, key).toBeGreaterThan(0);
      expect(en.length, key).toBeGreaterThan(0);
      expect(vars(tr), key).toEqual(vars(en));
    }
  });
});
