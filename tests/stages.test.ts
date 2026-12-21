import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { createWorld, projectView } from "../packages/engine";
import { careerKey, isOpen, LAST_STAGE, papersToNext, readCareers, STAGES, stageOf } from "../apps/web/src/game/stageRules";

const start = () => projectView(createWorld("1900", 1, true, true, [0]), 0);
const papers = (n: number) => {
  const v = start();
  return { ...v, papers: Array.from({ length: n }, () => ({ a: v.lab.id })) as typeof v.papers };
};

describe("stages", () => {
  test("own papers open the sections one group at a time", () => {
    expect([0, 1, 2, 3, 4, 5, 9].map((n) => stageOf(papers(n)))).toEqual([0, 1, 1, 2, 2, 3, 3]);
    expect([0, 1, 3, 5].map((n) => papersToNext(papers(n), stageOf(papers(n))))).toEqual([1, 2, 2, 0]);
  });
  test("papers of other institutes do not count", () => {
    const v = papers(5);
    const others = v.papers.map((p) => ({ ...p, a: v.lab.id + 1 }));
    expect(stageOf({ ...v, papers: others })).toBe(0);
  });
  test("time opens every section even without papers", () => {
    expect(STAGES.map((s) => stageOf({ ...start(), t: s.weeks }))).toEqual([0, 1, 2, LAST_STAGE]);
  });
  test("a team or a broken device needs its pages at once", () => {
    const v = start();
    expect(stageOf({ ...v, lab: { ...v.lab, staff: [...v.lab.staff, 2] } })).toBe(1);
    expect(stageOf({ ...v, lab: { ...v.lab, devices: v.lab.devices.map((d) => ({ ...d, broken: true })) } })).toBe(1);
  });
  test("research, funding and publishing are open from the first week", () => {
    for (const path of ["/", "/inbox", "/goals", "/research", "/research/new", "/research/proposals", "/finance", "/finance/funds", "/publications", "/literature", "/career", "/system", "/system/settings", "/system/help"])
      expect(isOpen(path, 0), path).toBe(true);
  });
  test("every held-back section is a real page and opens by the last stage", () => {
    const app = readFileSync(new URL("../apps/web/src/components/Navigation.tsx", import.meta.url), "utf8");
    const pages = new Set(["/staff/hiring", "/council", ...[...app.matchAll(/to: "([^"]+)"/g)].map((m) => m[1])]);
    for (const path of STAGES.flatMap((s) => s.paths as readonly string[])) {
      expect(pages.has(path), path).toBe(true);
      expect(isOpen(path, 0), path).toBe(false);
      expect(isOpen(path, LAST_STAGE), path).toBe(true);
    }
  });
  test("damaged storage falls back to everything open", () => {
    expect(readCareers("{oops")).toEqual({});
    expect(readCareers("[1]")).toEqual({});
    expect(readCareers('{"a":[1,2],"b":"x","c":[1]}')).toEqual({ a: [1, 2] });
  });
  test("careers that share the default seed stay apart", () => {
    const id = { lab: "Fener", founder: "Ada" };
    expect(careerKey("1900", id)).toBe(careerKey("1900", { ...id }));
    expect(careerKey("1900", id)).not.toBe(careerKey("1900", { ...id, founder: "Can" }));
    expect(careerKey("1900", undefined)).not.toBe(careerKey("1900", id));
  });
});
