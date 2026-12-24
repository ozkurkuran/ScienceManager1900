import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createWorld, projectView } from "../packages/engine";
import {
  declined,
  enterCareer,
  keepTeam,
  readNote,
  teamKept,
  writeNote,
} from "../apps/web/src/features/rescue/events";
import { careerKey } from "../apps/web/src/game/stageRules";

const A = careerKey("a", { lab: "A" }),
  B = careerKey("b", { lab: "B" });
const view = projectView(createWorld("a", 1, true, true, [0]), 0);

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, x: string) => void store.set(k, x),
  });
  vi.stubGlobal("window", new EventTarget());
  enterCareer(A);
});
afterEach(() => {
  enterCareer("");
  vi.unstubAllGlobals();
});

test("a meeting seen in one career is new in another, even in the same week", () => {
  writeNote("rescue", 40);
  expect(readNote("rescue")).toBe(40);
  enterCareer(B);
  expect(readNote("rescue")).toBeUndefined();
  enterCareer(A);
  expect(readNote("rescue")).toBe(40);
});
test("keeping the team in one career does not silence another", () => {
  keepTeam(view);
  expect(teamKept(view)).toBe(true);
  expect(declined("grow", view)).toBe(false);
  expect(teamKept({ ...view, t: view.t + 52 })).toBe(false);
  enterCareer(B);
  expect(teamKept(view)).toBe(false);
});
