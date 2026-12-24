import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { expect, test } from "vitest";
import * as content from "../packages/content";
import * as equipment from "../packages/content/equipment";
import * as instruments from "../packages/content/instruments";
import * as routes from "../packages/content/routes";
import * as technology from "../packages/content/technology";
import { createWorld, enableHistory, endWeek, legalActions, projectView, random, setDifficulty, setScenario, step, yearAt, yearEnd } from "../packages/engine";
import { RULES_ID } from "../packages/engine/checkpoint";
import type { Command, World } from "../packages/contracts";

const YEARS = 40;
const WEEKS = 13;
const SPARE_CASH = 60000;
/** They would end the career or leave nothing to run. */
const AVOIDED = new Set(["week", "dismiss", "sell", "release", "cancel"]);

/**
 * Plays forty years with commands picked by the seed, and managed weeks in between.
 * Later periods start in their first week with a new laboratory: that visits the
 * same rules as a career that got there, in a fraction of the time.
 */
function play({ seed, field, difficulty, from }: { seed: string; field: number; difficulty: 0 | 1 | 2; from: number }): World {
  const w = createWorld(seed, 1, true, true, [field]);
  if (difficulty !== 1) setDifficulty(w, difficulty);
  setScenario(w, "standard");
  enableHistory(w);
  if (from > 1900) w.t = yearEnd(from - 1) + 1;
  const end = Math.min(yearEnd(from + YEARS), endWeek({ campaign: true, future: true }));
  while (!w.labs[0].dead && w.t < end) {
    if (w.t >= endWeek(w)) step(w, { type: "future" });
    const choices = legalActions(projectView(w, 0)).filter((c) => !AVOIDED.has(c.type));
    // First the kind of command, so that long shopping lists do not crowd out the rest.
    const types = [...new Set(choices.map((c) => c.type))];
    const type = types[Math.floor(random(seed, "type", w.t) * types.length)];
    const same = choices.filter((c) => c.type === type);
    const pick: Command | undefined = same[Math.floor(random(seed, "pick", w.t) * same.length)];
    if (pick && w.labs[0].cash > SPARE_CASH) step(w, pick);
    step(w, { type: "delegate", i: yearAt(w.t + 1), m: 0, x: 1, n: WEEKS });
  }
  return w;
}
/** Game data without its texts: those are written "Turkish|English". */
const data = () =>
  JSON.stringify([content, equipment, instruments, routes, technology], (_, value: unknown) =>
    typeof value === "string" && value.includes("|") ? undefined
      : value instanceof Map ? [...value]
      : value instanceof Set ? [...value]
      : value);

const PERIODS = [
  { seed: "rules-a", field: 0, difficulty: 1, from: 1900 },
  { seed: "rules-b", field: 3, difficulty: 0, from: 1960 },
  { seed: "rules-c", field: 1, difficulty: 2, from: 2020 },
  { seed: "rules-d", field: 2, difficulty: 1, from: 2060 },
] as const;

/** Rule code without comments, layout and texts. checkpoint.ts holds the result, so it stays out. */
const code = () => {
  const root = fileURLToPath(new URL("../packages/", import.meta.url));
  return readdirSync(root, { recursive: true, encoding: "utf8" })
    .map((name) => name.replaceAll("\\", "/"))
    .filter((name) => name.endsWith(".ts") && !name.includes("node_modules/") && name !== "engine/checkpoint.ts")
    .sort()
    .map((name) => {
      const { outputText } = ts.transpileModule(readFileSync(root + name, "utf8"), {
        compilerOptions: { removeComments: true, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
      });
      return name + outputText.replace(/"(?:[^"\\\n]|\\.)*\|(?:[^"\\\n]|\\.)*"/g, '""').replace(/\s+/g, " ");
    })
    .join("\n");
};
const digest = (...parts: string[]) =>
  parts.reduce((hash, part) => hash.update(part), createHash("sha256")).digest("hex").slice(0, 16);

/** What the periods below come to. It changes only when careers really play out differently. */
const OUTCOME = "edf44346e544842d";

test("careers play out as recorded", () => {
  const worlds = PERIODS.map(play);
  // A period that ended early would leave most of the rules unvisited.
  worlds.forEach((w, i) => expect(w.t, PERIODS[i].seed).toBeGreaterThan(yearEnd(PERIODS[i].from + 30)));
  const outcome = digest(JSON.stringify(worlds));
  expect(OUTCOME, `Careers play out differently. Empty SAME_RULES in checkpoint.ts and set OUTCOME to "${outcome}".`).toBe(outcome);
}, 60_000);

test("RULES_ID names the current rules", () => {
  const id = digest(data(), code());
  expect(
    RULES_ID,
    `Rule code or game data changed. Set RULES_ID to "${id}". If a rule changed, empty SAME_RULES. ` +
      "If every career still plays out the same, add the old RULES_ID to it.",
  ).toBe(id);
});
