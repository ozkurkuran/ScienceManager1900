import routes from "./facilities.json";
import expansion from "./fields.json";
import { futureStart, futureTopics } from "./future";

type Facility = (typeof routes)[keyof typeof routes];
const byTopic: (Facility | undefined)[] = [];
const links: number[][] = [];
const areas = new Map<number, string[]>();
/** The same with the fields that find a use for the facility after 2026. */
const futureAreas = new Map<number, string[]>();
export const facilities = Object.values(routes);
for (const [i, t] of [...expansion.entries, ...futureTopics].entries()) {
  if (!t.route) continue;
  const q = expansion.offset + i;
  const profile = routes[t.route as keyof typeof routes];
  byTopic[q] = profile;
  links[q] = t.supporting ?? [];
  // A future topic must not widen what an instrument was good for in earlier years.
  for (const known of q < futureStart ? [areas, futureAreas] : [futureAreas]) {
    const fields = known.get(profile.model) ?? [];
    const field = t.key.slice(0, 3);
    if (!fields.includes(field)) fields.push(field);
    known.set(profile.model, fields);
  }
}
export const researchFacility = (q: number) => byTopic[q];
export const supportingTopics = (q: number) => links[q];
export const facilityFields = (model: number, year = 1900) =>
  (year > 2026 ? futureAreas : areas).get(model);
export const routeStart = byTopic.findIndex(Boolean);
