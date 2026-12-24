import base from "./demo.json";
import balance from "./balance.json";
import extras from "./extensions.json";
const demo = { ...base, questions: [...base.questions, ...extras.questions] };
const b = {
  ...balance,
  work: [...balance.work, ...extras.work],
  probability: [...balance.probability, ...extras.probability],
};
export { demo, b };
export const questions = demo.questions.map(
  ([material, property, variable, mode, requires]) => ({
    material: String(material),
    property: String(property),
    variable: String(variable),
    mode: +mode,
    requires: +requires,
  }),
);
export const digest = JSON.stringify([demo, b, extras])
  .split("")
  .reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
  .toString(16);
import eras from "./eras.json";
import program from "./program.json";
import registry from "./disciplines.json";
/** Display names of every field, keyed by its three-letter code. */
export const names: Record<string, string> = registry.names;
export const scienceKey = program.version + "/" + program.digest;
export const originalCount = program.entries.length;
export const careerKey = "career-1/" + eras.digest;
/** Every field. Indexes are stable: per-scientist arrays and saves use them. */
export const disciplines = Object.keys(names);
/** The five starting fields, which are also the first five disciplines. */
export const fields = disciplines.slice(0, 5);
export { registry };
const initial = program.entries.map((e, i) => {
  const requires = program.entries.findIndex((p) => p.key === e.parent);
  if (e.parent && (requires < 0 || requires >= i))
    throw Error("Invalid science dependency");
  return {
    ...e,
    requires,
    material: names[e.key.slice(0, 3)],
    property: e.topic,
  };
});
const variableOf = (mode: number) =>
  mode === 2
    ? "Kayıt serisi|Record series"
    : mode === 1
      ? "Sinyal|Signal"
      : "Işık şiddeti|Light intensity";
import expansion from "./fields.json";
import { futureStart, futureTopics, laterStart } from "./future";
export { futureStart, laterStart };
/** First topic index of the expansion fields (see tools/fields.py). */
export const expansionStart = expansion.offset;
// Second question of a pair can draw on the first. Some first questions
// benefit from a different discipline in the previous period.
export const pilot = [
  ...initial,
  ...eras.entries.map((e, i) => {
    const field = e.key.slice(0, 3);
    const requires =
      i % 2
        ? originalCount + i - 1
        : i < 10
          ? [0, 3, 5, 8, 11][i / 2]
          : originalCount + i - 10 + (i % 10 === 0 ? 8 : -2);
    const variable = variableOf(e.mode);
    return {
      ...e,
      material: names[field],
      property: e.topic,
      variable,
      requires,
      parent: "",
    };
  }),
  // Expansion fields open only by hiring a specialist; their topics come last
  // so earlier indexes stay stable. Years and prerequisites are absolute.
  // Fictional topics of 2027-2100 follow them (see tools/future.py).
  ...[...expansion.entries, ...futureTopics].map((e) => ({
    ...e,
    material: names[e.key.slice(0, 3)],
    property: e.topic,
    variable: variableOf(e.mode),
    parent: "",
    fallback: false,
    partner: undefined as string | undefined,
    transfer: 0,
  })),
];
if (futureStart !== expansionStart + expansion.entries.length)
  throw Error("Expansion offset does not match the topic list");
import programQuestions from "./questions.json";
/** Research question per topic key, TR|EN: program and era topics, then expansion. */
export const researchQuestions: Record<string, string> = {
  ...programQuestions,
  ...Object.fromEntries([...expansion.entries, ...futureTopics].map((e) => [e.key, e.question])),
};
export const inherited: Record<string, number> = eras.foundation;
import edition from "./edition.json";
import timeline from "./timeline.json";
import history from "./history.json";
export { edition, timeline, history };
// Every device model; models past the original six exist only in Edition 2.
export const catalog = {
  names: [...demo.devices, ...edition.devices.extra.names],
  cost: [...b.cost, ...edition.devices.extra.cost],
  sigma: [...b.sigma, ...edition.devices.extra.sigma],
  /** 0 optical, 1 electrical, 2 field instrument for deviceless topics. */
  kind: [...b.cost.map((_, i) => i % 2), ...edition.devices.extra.kind],
  /** Field a device is restricted to; "" serves physics and chemistry alike. */
  field: [...b.cost.map(() => ""), ...edition.devices.extra.field],
};
const hash = (s: string) =>
  s
    .split("")
    .reduce(
      (h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0,
      2166136261,
    )
    .toString(16);
const editionKeyFor = (expansionDigest: string) =>
  edition.version +
  "/" +
  hash(JSON.stringify([edition, timeline, history, expansionDigest]));
export const editionKey = editionKeyFor(expansion.digest);
/**
 * Earlier fields.json digests, oldest first. Expansion topics are only ever
 * appended, so careers saved with an earlier list replay with the same topic
 * indexes. When fields.json changes, add its previous digest here
 * (tests/saveCompat.test.ts fails until you do).
 */
export const previousExpansionDigests = [
  "fbc6c23cd6902800daef4e8f4b2ab02c5f2e2b56f6e983f763ccbc92886bc09e", // v1.46.0
  "9c1b706d4c9c64baff4e2ffa76328495fc513d2b75852695237a16ba23c46f70", // v0.27.0
  "80389589a392d4f28b7f391627ac33b6ca70ab9c6e73ab3e70a4d45070b4fef5", // v1.32.0
  "3273a9505df729d93371b24a6d0a61b1f0c19e87cfc6a405b49264c1f78967ea", // v1.34.0
  "a5d369c632a30ea04232133e29c936d8b209aa1881c6b917693d835fa8fc15c3", // v1.35.0
  "86819abe20d915b7d7f1c8f983f767f296f52b843c03426930a696948adf7d40", // v1.36.0
  "e24a8e7ece69f0ada68af172f06a8c8e24976871baa419c699d8b400118629c7", // v1.48.0
];
/** Edition keys of saves made before the latest expansion topics. */
export const legacyEditionKeys = previousExpansionDigests.map(editionKeyFor);
export const eraInfo = eras.entries;
export function topics(science?: boolean) {
  return science ? pilot : questions;
}
