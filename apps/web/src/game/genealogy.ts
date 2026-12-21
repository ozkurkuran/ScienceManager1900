/**
 * Pure presentation model for first-generation Scientific Genealogy (Bilimsel soy ağacı).
 * Uses immutable student IDs and immutable Scientist.id adviser references so save/load,
 * adviser retirement, and staff-slot reuse never corrupt relationships.
 */
import type { Paper } from "../../../../packages/contracts";
import { active, member, type View } from "../../../../packages/engine";
import { labName, personName } from "./identity";

export type StudentStatus =
  | "in_training"
  | "awaiting_decision"
  | "retained"
  | "placed";

export type GenealogyEntry = {
  /** 1-based career-wide immutable identifier. */
  id: number;
  tag: string;
  /** Generation depth in the institute's academic lineage (1 = first generation, 2+ = descendant). */
  generation: number;
  parentStudentId: number | null;
  /** Index in `v.lab.council.students` for council commands (`retain` / `place`). */
  index: number;
  mentorId: number;
  mentorName: string;
  mentorActive: boolean;
  /** Week training began; null for legacy records where start week was not stored. */
  startedWeek: number | null;
  /** Expected completion week (never shown as actual graduation). */
  expectedEndWeek: number;
  /** Actual placement/graduation week; null while awaiting decision or in legacy records. */
  placedWeek: number | null;
  status: StudentStatus;
  /** 0 = retained at institute, 1..3 = rival lab, null = awaiting decision. */
  destination: number | null;
  destinationName: string | null;
  /** Active project topic IDs where this student's adviser currently bears the 10% advising load. */
  advisingProjects: number[];
  /** Only papers with an explicit verified author-ID match (never inferred from destination lab). */
  authoredPapers: Paper[];
};

export type GenealogySummary = {
  entries: GenealogyEntry[];
  seats: number;
  maxGeneration: number;
  inTraining: number;
  awaitingDecision: number;
  retained: number;
  placed: number;
};

/**
 * Validates that adding `mentorId -> studentId` does not create a self-loop or ancestor cycle.
 */
export function isValidMentorship(
  links: readonly { studentId: number; mentorId: number }[],
  studentId: number,
  mentorId: number,
): boolean {
  if (studentId === mentorId) return false;
  const parentOf = new Map<number, number>();
  for (const link of links) parentOf.set(link.studentId, link.mentorId);
  let cur: number | undefined = mentorId;
  const seen = new Set<number>([studentId]);
  while (cur !== undefined) {
    if (seen.has(cur)) return false;
    seen.add(cur);
    cur = parentOf.get(cur);
  }
  return true;
}

/**
 * Builds the first-generation scientific genealogy from `v.lab.council.students`.
 * Never mutates state, never infers unrecorded dates, and never conflates staff slots with mentorship.
 */
export function genealogy(v: View): GenealogySummary {
  const c = v.lab.council;
  const raw = c?.students ?? [];
  const seats = c?.seats ?? 1;

  // Map currently active Scientist.ids to their active projects.
  const activeMentorSlots = new Map<number, number>();
  if (v.lab.institute) {
    for (const slot of v.lab.staff) {
      const m = member(v.lab.institute, slot);
      if (m) activeMentorSlots.set(m.id, slot);
    }
  }

  // Map retained graduates who joined the staff by their Scientist.id for multi-generation linking.
  const studentByScientist = new Map<number, number>();
  const parentByStudent = new Map<number, number | null>();
  raw.forEach((s, index) => {
    const id = s.id ?? index + 1;
    if (s.scientistId !== undefined) studentByScientist.set(s.scientistId, id);
  });
  raw.forEach((s, index) => {
    const id = s.id ?? index + 1;
    const parentId =
      s.parentStudentId ?? studentByScientist.get(s.mentor) ?? null;
    parentByStudent.set(id, parentId === id ? null : parentId);
  });

  const generationOf = (id: number): number => {
    let gen = 1;
    let cur = parentByStudent.get(id) ?? null;
    const visited = new Set<number>([id]);
    while (cur !== null && !visited.has(cur)) {
      visited.add(cur);
      gen++;
      cur = parentByStudent.get(cur) ?? null;
    }
    return gen;
  };

  const entries: GenealogyEntry[] = raw.map((s, index) => {
    const id = s.id ?? index + 1;
    const mentorSlot = activeMentorSlots.get(s.mentor);
    const mentorActive = mentorSlot !== undefined;

    const status: StudentStatus =
      s.dest === 0
        ? "retained"
        : s.dest !== undefined
          ? "placed"
          : s.due <= v.t
            ? "awaiting_decision"
            : "in_training";

    // Reflect existing councilRate (0.9x) advising load on active projects led/staffed by this adviser.
    const advisingProjects =
      status === "in_training" && mentorSlot !== undefined
        ? v.lab.projects
            .filter((p) => active(p) && p.team.includes(mentorSlot))
            .map((p) => p.q)
        : [];

    const destination = s.dest === undefined ? null : s.dest;
    const destinationName =
      destination === null
        ? null
        : destination === 0
          ? labName(v, v.lab.id)
          : labName(v, destination);

    const authoredPapers =
      s.scientistId !== undefined
        ? v.papers.filter(
            (p) => p.a === v.lab.id && p.authors?.includes(s.scientistId!),
          )
        : [];

    return {
      id,
      tag: "S" + id,
      generation: generationOf(id),
      parentStudentId: parentByStudent.get(id) ?? null,
      index,
      mentorId: s.mentor,
      mentorName: personName(v, s.mentor),
      mentorActive,
      startedWeek: s.started ?? null,
      expectedEndWeek: s.due,
      placedWeek: s.placedAt ?? null,
      status,
      destination,
      destinationName,
      advisingProjects,
      authoredPapers,
    };
  });

  const maxGeneration = entries.reduce((m, e) => Math.max(m, e.generation), 0);

  return {
    entries,
    seats,
    maxGeneration,
    inTraining: entries.filter((e) => e.status === "in_training").length,
    awaitingDecision: entries.filter((e) => e.status === "awaiting_decision").length,
    retained: entries.filter((e) => e.status === "retained").length,
    placed: entries.filter((e) => e.status === "placed").length,
  };
}
