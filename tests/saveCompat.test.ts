import { expect, test } from "vitest";
import expansion from "../packages/content/fields.json";
import {
  editionKey,
  legacyEditionKeys,
  previousExpansionDigests,
} from "../packages/content";
import {
  createWorld,
  restore,
  serialize,
  skippedOnRestore,
  step,
} from "../packages/engine";

/** A short edition-2 career, as the New career screen starts it. */
function career() {
  const w = createWorld("compat", 1, true, true, [0]);
  for (let i = 0; i < 6; i++) step(w);
  return serialize(w);
}

test("the current fields digest is not yet listed as a previous one", () => {
  // Changing fields.json changes the digest. Add the old digest to
  // previousExpansionDigests, then update the pin below.
  expect(expansion.digest).toBe(
    "28cee16db45e9c3d898d47fca10eae9443efc0aeff714d5f2f3e516fcb96cd48",
  );
  expect(previousExpansionDigests).not.toContain(expansion.digest);
});

test("careers saved before the latest expansion topics still load", () => {
  const current = career();
  expect(JSON.parse(current).pack).toContain("/" + editionKey + "/");
  for (const key of legacyEditionKeys) {
    const old = current.replace("/" + editionKey + "/", "/" + key + "/");
    expect(old).not.toBe(current);
    const w = restore(old);
    expect(w.t).toBe(6);
    // The next save carries the current pack.
    expect(serialize(w)).toBe(current);
  }
});

test("an unknown pack is still rejected", () => {
  const forged = career().replace("/" + editionKey + "/", "/edition-2/deadbeef/");
  expect(() => restore(forged)).toThrow("Pack");
});

test("a career keeps loading when a rule update makes an old command illegal", () => {
  const saved = JSON.parse(career());
  // A project on a topic the career cannot open, as after a rule change.
  saved.commands.splice(3, 0, [0, { type: "open", q: 99999, d: -1, m: 0 }]);
  const w = restore(JSON.stringify(saved));
  expect(skippedOnRestore(w)).toBe(1);
  expect(w.t).toBe(6);
  const resaved = serialize(w);
  expect(resaved).toBe(career());
  expect(skippedOnRestore(restore(resaved))).toBe(0);
});

test("an older save that drops a command still loads after it is saved again", () => {
  const saved = JSON.parse(career());
  // Saved before the log-index markers existed.
  delete saved.environmentStart;
  delete saved.grantRetryStart;
  saved.commands.splice(3, 0, [0, { type: "open", q: 99999, d: -1, m: 0 }]);
  const w = restore(JSON.stringify(saved));
  expect(skippedOnRestore(w)).toBe(1);
  expect(w.environmentStart).toBe(w.log.length);
  expect(w.grantRetryStart).toBe(w.log.length);
  expect(restore(serialize(w))).toEqual(w);
});

