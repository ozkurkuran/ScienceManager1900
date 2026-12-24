import type { Lab, Project, Scientist } from "../contracts";
import { disciplines, pilot, registry } from "../content";
import { topicFieldIndex } from "./topicIndex";

/**
 * Field affinity: how much work in one field helps another.
 *
 * Direct links come from disciplines.json. A longer path keeps the product of
 * its links, discounted by `hop` for each extra step, so physics reaches
 * nanotechnology through materials science while biology and electrical
 * engineering stay far apart. Every pair keeps a small floor.
 */
const size = disciplines.length;
const position = new Map(disciplines.map((code, i) => [code, i]));

function strongestPaths() {
  const m: number[][] = disciplines.map((_, i) =>
    disciplines.map((_, j) => (i === j ? 1 : 0)),
  );
  for (const [a, b, weight] of registry.links as [string, string, number][]) {
    const i = position.get(a),
      j = position.get(b);
    if (i === undefined || j === undefined || i === j || !(weight > 0 && weight < 1))
      throw Error(`Invalid field link ${a}-${b}`);
    m[i][j] = m[j][i] = weight;
  }
  // Max-product Floyd–Warshall; all weights are below 1, so no cycle helps.
  for (let k = 0; k < size; k++)
    for (let i = 0; i < size; i++)
      for (let j = 0; j < size; j++) {
        const via = m[i][k] * m[k][j] * registry.hop;
        if (via > m[i][j]) m[i][j] = via;
      }
  return m.map((row) => row.map((x) => Math.max(registry.floor, x)));
}
const matrix = strongestPaths();

/** Index of a field code in the full registry, or -1. */
export const disciplineIndex = (code: string) => position.get(code) ?? -1;
export const topicCode = (q: number) => pilot[q].key.slice(0, 3);

/** Affinity between two field codes, 1 for the same field. */
export function affinity(a: string, b: string) {
  const i = position.get(a),
    j = position.get(b);
  if (i === undefined || j === undefined) return a === b ? 1 : registry.floor;
  return matrix[i][j];
}

/** Fields closest to a field, strongest first (the field itself excluded). */
export function neighbours(code: string, min = 0.3) {
  return disciplines
    .filter((other) => other !== code && affinity(code, other) >= min)
    .sort((x, y) => affinity(code, y) - affinity(code, x));
}

/** Banded affinity for display: 2 close, 1 related, 0 distant. */
export const closeness = (a: string, b: string) => {
  const x = affinity(a, b);
  return x >= 0.5 ? 2 : x >= 0.25 ? 1 : 0;
};

/** Fields the lab has ever run a project in. */
export function workedFields(l: Lab) {
  return [...new Set(l.projects.map((p) => topicCode(p.q)))];
}

/** Each older project counts this much less than the next one. */
const RECENCY = 0.85;

/**
 * How well a field fits the lab's work: the affinity of every project's field
 * to this one (1 for the same field), averaged with recent projects weighing
 * more. A lab moving along a path (physics, electronics, materials,
 * nanotechnology) stays close to where it is heading; one that tries a
 * distant field loses part of its edge, and regains it by returning to its
 * own work. 1 before the first project.
 */
export function kinship(l: Lab, code: string) {
  let sum = 0,
    total = 0,
    weight = 1;
  const row = matrix[disciplineIndex(code)];
  for (let i = l.projects.length - 1; i >= 0; i--) {
    sum += weight * row[topicFieldIndex[l.projects[i].q]];
    total += weight;
    weight *= RECENCY;
  }
  return total ? sum / total : 1;
}

/** Speed multiplier from kinship: 1.15 focused, 1.10 close, 0.90 scattered. */
export const kinshipSpeed = (k: number) => 0.9 + 0.25 * k;
/** Measurement uncertainty multiplier: 0.90 focused, 1.00 scattered. */
export const kinshipNoise = (k: number) => 1 - 0.1 * k;

/** Each published paper in another field passes on this share of its weight. */
const SHARE = 0.5;
/** Neighbour papers can add at most this much experience. */
const RELATED_CAP = 5;

/**
 * Experience carried over from published work in nearby fields, including
 * joint papers credited to this field. Rounded down so one distant paper does
 * not count.
 */
export function relatedExperience(l: Lab, code: string) {
  const field = disciplineIndex(code);
  let sum = 0;
  for (const p of l.projects) {
    if (p.status !== "published") continue;
    const own = topicFieldIndex[p.q];
    if (own === field) continue;
    sum += p.joint === field ? 1 : matrix[own][field] * SHARE;
    if (sum >= RELATED_CAP) return RELATED_CAP; // More papers only add to it.
  }
  return Math.min(RELATED_CAP, Math.floor(sum));
}

/** A joint paper needs a co-field at least this close to the topic. */
export const JOINT_MIN = 0.5;

/**
 * The nearby field a team adds to a project, if any: the closest specialty a
 * member holds outside the topic's field. Earned and hired specialties count.
 */
export function jointField(
  code: string,
  team: Scientist[],
  specialties: (p: Scientist) => string[],
) {
  let best = "",
    score = JOINT_MIN;
  for (const p of team)
    for (const s of specialties(p)) {
      if (s === code) continue;
      const x = affinity(code, s);
      if (x >= score && (x > score || !best || s < best)) {
        best = s;
        score = x;
      }
    }
  return best;
}

/** Joint credit recorded at publication (Edition 2 only). */
export const jointOf = (p: Project) =>
  p.joint === undefined ? undefined : disciplines[p.joint];
