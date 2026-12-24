import type { Command, Institute, Lab, Scientist } from "../contracts";
import { b, fields, disciplines } from "../content";
import { affinity } from "./affinity";
import reports from "../content/scientists.json";
import education from "../content/education.json";
import expansion from "../content/fields.json";
import { futurePeople } from "../content/future";

// Report IDs, not array positions, are part of the replay format.
// 0..34 remain reserved for the five ordinary staff generations.
// A profile keeps its report fields and gains its own report's discipline
// (SCI's source code) and any expansion field the field reports credit it with.
const reportProfiles = reports.map((row) => {
  const parts = row.id.split("-");
  const id =
    parts.length === 2
      ? 1000 + Number(parts[1])
      : row.start * 100 + Number(parts[3]);
  const extra = (expansion.people.extra as Record<string, string[]>)[row.id];
  return {
    ...row,
    id,
    report: row.id,
    fields: [...new Set([...row.fields, row.source, ...(extra ?? [])])],
  };
});
// Researchers of the fields without an SCI report: 600000 + field * 100 + record.
const fieldProfiles = expansion.people.profiles.map((row) => ({
  id: 600000 + disciplines.indexOf(row.field) * 100 + Number(row.report.slice(-2)),
  name: row.name,
  start: row.start,
  end: row.end,
  source: row.field,
  fields: [row.field],
  subject: row.subject,
  collaboration: row.collaboration,
  report: row.report,
}));
/** Profiles from here on are invented people of 2027-2100. */
export const FUTURE_PEOPLE = 700000;
export const isFuturePerson = (id: number): boolean => id >= FUTURE_PEOPLE;
const nth = new Map<string, number>();
const futureProfiles = futurePeople.map((row) => {
  const n = (nth.get(row.field) ?? 0) + 1;
  nth.set(row.field, n);
  return {
    id: FUTURE_PEOPLE + disciplines.indexOf(row.field) * 100 + n,
    name: row.name,
    start: row.start,
    end: row.end,
    source: row.field,
    fields: [row.field],
    subject: row.subject,
    collaboration: row.collaboration,
    report: `${row.field}-2027-2100-${n}`,
  };
});
export const historicalProfiles = [...reportProfiles, ...fieldProfiles, ...futureProfiles].map(
  (row) => ({
    ...row,
    skill: 10 + Math.floor(row.collaboration / 20),
    trait: row.collaboration >= 80 ? 2 : row.collaboration >= 60 ? 1 : 0,
  }),
);
const reportPool = historicalProfiles.slice(0, reportProfiles.length);
const profiles = new Map(historicalProfiles.map((p) => [p.id, p]));
export const profileFor = (id: number) => profiles.get(id);
export const scientistById = (s: Institute, id: number) =>
  s.historical?.[id] ?? s.people[id];
export const slotOf = (s: Institute, id: number) =>
  s.historical?.[id]?.slot ?? id % 7;
// One week in a pre-personalization save is worth 100 points.
export const specializationPoints = 2600;
export const fieldWeeks = (p: Scientist, field: number) =>
  p.fieldWeeks?.[field] ?? 0;

export function recordFixedWeek(
  p: Pick<Scientist, "fieldWeeks">,
  field: number,
) {
  // Arrays from five-field saves are shorter than the registry.
  const weeks = (p.fieldWeeks ??= fields.map(() => 0));
  weeks[field] = (weeks[field] ?? 0) + 1;
}

export function initialSpecialty(p: Scientist, field: number) {
  return (
    p.specialty === field ||
    !!profileFor(p.id)?.fields.includes(disciplines[field])
  );
}

export function fieldPoints(p: Scientist, field: number) {
  if (initialSpecialty(p, field)) return specializationPoints;
  return (
    p.fieldPoints?.[field] ??
    Math.min(specializationPoints, fieldWeeks(p, field) * 100)
  );
}

// Fictional aptitudes for analytical, meticulous and communicative researchers.
const aptitude: Record<string, number[]> = {
  PHY: [10, 6, 2],
  BIO: [2, 8, 10],
  CHE: [6, 10, 2],
  MED: [2, 6, 10],
  MAT: [10, 0, 4],
};
// Later fields borrow the aptitude of the closest starting field.
const aptitudeOf = (code: string) =>
  aptitude[code] ??
  aptitude[
    fields.reduce((best, f) => (affinity(code, f) > affinity(code, best) ? f : best))
  ];
export function learningRate(p: Scientist, field: number) {
  const model = models.find((e) => e.code === p.model);
  return (
    100 +
    (p.skill - 8) * 3 +
    aptitudeOf(disciplines[field])[p.trait] +
    (model?.learning ?? 0)
  );
}

export function recordFieldWeek(p: Scientist, field: number) {
  // A course changes future work without rewriting earned points.
  const points = (p.fieldPoints ??= fields.map((_, i) => fieldPoints(p, i)));
  points[field] = Math.min(
    specializationPoints,
    (points[field] ?? fieldPoints({ ...p, fieldPoints: undefined }, field)) +
      learningRate(p, field),
  );
  recordFixedWeek(p, field);
}

// Predict uninterrupted work, including the general skill increases it earns.
export function weeksToSpecialize(p: Scientist, field: number) {
  let remaining = specializationPoints - fieldPoints(p, field);
  const forecast = { ...p };
  let weeks = 0;
  while (remaining > 0) {
    remaining -= learningRate(forecast, field);
    workWeek(forecast);
    weeks++;
  }
  return weeks;
}

export function matchesField(p: Scientist, field: number) {
  return fieldPoints(p, field) >= specializationPoints;
}

export function fieldBonus(p: Scientist, field: number) {
  if (matchesField(p, field)) return 9;
  return fieldPoints(p, field) >= specializationPoints / 2 ? 4 : 0;
}

/** Best help from a specialty in a nearby field, scaled by its affinity. */
export function nearbyBonus(p: Scientist, field: number) {
  const code = disciplines[field];
  let best = 0;
  disciplines.forEach((other, j) => {
    if (j !== field)
      best = Math.max(best, Math.round(fieldBonus(p, j) * affinity(code, other)));
  });
  return best;
}

export function specialties(p: Scientist) {
  return disciplines.filter((_, index) => matchesField(p, index));
}

export function candidates(l: Lab, year: number) {
  const hired = new Set(
    Object.keys(l.institute.historical ?? {}).map(
      (id) => profileFor(+id)?.name,
    ),
  );
  // Field-report researchers join only careers that can open new fields,
  // so the five-field editions keep their candidate pools and replays.
  const pool = l.openFields ? historicalProfiles : reportPool;
  return pool.filter(
    (p) => p.start <= year && year <= p.end && !hired.has(p.name),
  );
}
// Founding departments remain the save seed and determine the starting kit.
export function researchFields(l: Lab, founding?: number[]) {
  if (l.openFields) return [...l.openFields];
  return l.multidisciplinary && founding
    ? [
        ...founding,
        ...fields.map((_, i) => i).filter((i) => !founding.includes(i)),
      ]
    : founding;
}
export function vacantPost(l: Lab) {
  return b.salary
    .map((_, i) => i + 1)
    .filter((i) => !l.staff.includes(i))
    .sort((a, c) => b.salary[a - 1] - b.salary[c - 1])[0];
}
export const signingCost = (slot: number, id: number) =>
  b.salary[slot - 1] * (b.hireWeeks + profileFor(id)!.skill - 8);
export function appoint(
  l: Lab,
  slot: number,
  id: number,
  departments?: number[],
) {
  const s = l.institute,
    p = profileFor(id)!;
  const specialty =
    departments?.find((f) => p.fields.includes(disciplines[f])) ??
    disciplines.indexOf(p.fields[0]);
  (s.historical ??= {})[id] = {
    id,
    slot,
    specialty,
    trait: p.trait,
    skill: p.skill,
    fame: 0,
    weeks: 0,
    papers: 0,
    citations: 0,
    training: 0,
    awards: 0,
  };
  (s.posts ??= {})[slot] = id;
  l.staff.push(slot);
}
// At the end of a report period the regular post holder takes over the same
// salary and projects. Earlier papers and pending events keep the original ID.
export function handover(s: Institute, year: number): number[] {
  if (!s.posts) return [];
  const slots: number[] = [];
  for (const [slot, id] of Object.entries(s.posts)) {
    if (profileFor(id)!.end >= year) continue;
    const next = s.people[s.regularPosts?.[+slot] ?? s.generation * 7 + Number(slot)];
    const previous = scientistById(s, id);
    if (previous.contract !== undefined) next.contract = previous.contract;
    delete next.offer;
    delete next.counterAtWorkWeek;
    delete s.posts[+slot];
    slots.push(+slot);
  }
  return slots;
}

export const models = education.map((e) => ({
  ...e,
  code: Number(e.id.slice(4)),
  learning: Math.round((2 * e.speed + e.quality) / 8),
  fee: 2000 + e.cost * 60,
  cooldown: 20 - Math.floor(e.speed / 8),
  gain: e.quality >= 85 ? 3 : e.quality >= 60 ? 2 : 1,
  workWeeks: 26 - Math.floor(e.speed / 10),
}));
export function coursesFor(p: Scientist, year: number, departments?: number[]) {
  if (p.skill >= 20 && fields.every((_, i) => matchesField(p, i))) return [];
  return models.filter(
    (e) =>
      (p.skill < 20 || e.code !== p.model) &&
      e.year <= year &&
      (e.fields.length === fields.length ||
        e.fields.some((f) => {
          const index = disciplines.indexOf(f);
          return (
            (!departments || departments.includes(index)) &&
            (matchesField(p, index) ||
              (p.id % 7 === 0 && !profileFor(p.id) && !!departments))
          );
        })),
  );
}
export function developmentActions(
  l: Lab,
  year: number,
  t: number,
  departments: number[] | undefined,
  add: (type: string, args: Partial<Command>, cost: number) => void,
) {
  const s = l.institute;
  const slot = vacantPost(l);
  if (slot !== undefined)
    for (const p of candidates(l, year))
      add("recruit", { i: slot, d: p.id }, signingCost(slot, p.id));
  for (const i of l.staff) {
    const p = scientistById(s, s.posts?.[i] ?? s.regularPosts?.[i] ?? s.generation * 7 + i);
    if (p.training > t) continue;
    for (const e of coursesFor(p, year, departments))
      add("study", { i, d: e.code }, e.fee);
  }
}
export function enroll(p: Scientist, t: number, code: number) {
  const e = models.find((e) => e.code === code)!;
  const previous = models.find((m) => m.code === p.model)?.workWeeks ?? 26;
  p.progress = Math.floor(
    ((p.progress ?? p.weeks % 26) * e.workWeeks) / previous,
  );
  p.model = code;
  p.skill = Math.min(20, p.skill + e.gain);
  p.training = t + e.cooldown;
  return e.fee;
}
export function workWeek(p: Scientist) {
  p.weeks++;
  if (p.model === undefined) {
    if (p.weeks % 26 === 0) p.skill = Math.min(20, p.skill + 1);
    return;
  }
  const interval = models.find((e) => e.code === p.model)!.workWeeks;
  p.progress = (p.progress ?? 0) + 1;
  if (p.progress >= interval) {
    p.progress -= interval;
    p.skill = Math.min(20, p.skill + 1);
  }
}
