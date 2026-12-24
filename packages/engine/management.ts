import type { Lab, Paper, Project, Scientist } from "../contracts";
import { b, pilot, futureStart } from "../content";
import { random } from "./math";

// Compare options over one budget year. Include the whole salary commitment,
// idle weeks and a repair allowance, without consulting hidden research draws.
export function annualCost(
  upfront: number,
  weekly: number,
  idle: number,
  idleWeeks: number,
  risk = 0,
) {
  return (
    upfront +
    52 * weekly +
    idle * Math.max(0, Math.min(52, idleWeeks)) +
    Math.round(52 * risk * b.repair)
  );
}
/** After 2026 a question of the day counts for more than one left over from history. */
const FUTURE_APPEAL = 2;
export function projectValue(q: number, cost: number) {
  const topic = pilot[q];
  const work = Math.max(1, topic.effort * topic.review);
  return (
    ((1 + topic.interest) * (q >= futureStart ? FUTURE_APPEAL : 1)) /
    Math.sqrt(work * Math.max(1, cost + topic.review * b.run))
  );
}

// Use only the papers already visible to this particular institute.
export function responseToPlayer(l: Lab, papers: Paper[], t: number) {
  const recent =
    l.management && l.id
      ? papers.filter((p) => p.a === 0 && p.t <= t && t - p.t < 156)
      : [];
  const fields = new Map<string, number>();
  const findings = new Set<number>();
  for (const p of recent) {
    const field = pilot[p.q].key.slice(0, 3);
    fields.set(field, (fields.get(field) ?? 0) + 1);
    if (p.p >= b.pre) findings.add(p.q);
  }
  return (q: number) => {
    const share =
      (fields.get(pilot[q].key.slice(0, 3)) ?? 0) / Math.max(1, recent.length);
    if (l.id === 1) return 0.35 * share;
    if (l.id === 2) return findings.has(q) ? 0.5 : 0.1 * share;
    return -0.35 * share;
  };
}

export function careerGoal(p: Scientist) {
  return [
    "Uzmanlık alanında çalışmak|Work in specialty",
    "Hassas veya kör deney yürütmek|Run precision or blind tests",
    "Ekip çalışması yapmak|Collaborate on a team",
  ][p.trait];
}
export function goalMet(p: Scientist, project: Project, field: number) {
  return p.trait === 0
    ? p.specialty === field
    : p.trait === 1
      ? project.m === 3 || !!project.blind
      : project.team.length > 1;
}
export function cohesion(people: Scientist[]) {
  if (people.length < 2) return 1;
  const variety = new Set(people.map((p) => p.trait)).size;
  return (
    1 +
    0.03 * (variety - 1) +
    (0.01 * people.filter((p) => (p.loyalty ?? 0) >= 10).length) / people.length
  );
}
export function learn(p: Project) {
  p.lessons = Math.min(5, (p.lessons ?? 0) + 1);
}
export const lessonFactor = (p: Pick<Project, "lessons">) =>
  1 + 0.03 * (p.lessons ?? 0);
// Rare follow-up on a real observation. The extra reading keeps the
// instrument's bias group and cannot count as independent replication.
export function discovery(seed: string, t: number, l: Lab, p: Project) {
  return (
    !!l.management &&
    !p.discovery &&
    random(seed, "follow-up", l.id, t, p.q) < 0.02 + 0.01 * (p.lessons ?? 0)
  );
}
