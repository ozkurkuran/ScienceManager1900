import routes from "./facilities.json";
import expansion from "./fields.json";
import { futureTopics } from "./future";

type Facility = (typeof routes)[keyof typeof routes];
const byTopic: (Facility | undefined)[] = [];
const links: number[][] = [];
const areas = new Map<number, string[]>();
export const facilities = Object.values(routes);
for (const [i, t] of [...expansion.entries, ...futureTopics].entries()) {
  if (!t.route) continue;
  const q = expansion.offset + i;
  const profile = routes[t.route as keyof typeof routes];
  byTopic[q] = profile;
  links[q] = t.supporting ?? [];
  const fields = areas.get(profile.model) ?? [];
  const field = t.key.slice(0, 3);
  if (!fields.includes(field)) fields.push(field);
  areas.set(profile.model, fields);
}
export const researchFacility = (q: number) => byTopic[q];
export const supportingTopics = (q: number) => links[q];
export const facilityFields = (model: number) => areas.get(model);
export const routeStart = byTopic.findIndex(Boolean);
