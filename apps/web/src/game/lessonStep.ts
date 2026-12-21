/**
 * Maps the guided "first paper" state onto the seven steps of the Grafik
 * guide panel. The game's own progression stays in charge; this
 * only names where the player is.
 *
 * 1 start the project · 2 first reading · 3 read the evidence level and
 * strengthen the first result ·
 * 4 reach the data target · 5 choose a journal and submit ·
 * 6 wait for the referees · 7 first paper published
 */
export type LessonStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const LESSON_STEPS = 7;

export function lessonStep(s: {
  /** An own paper has been published. */
  done: boolean;
  project?: { status: string; readings: number };
  /** The player confirmed the evidence explanation (step 3). */
  evidenceSeen: boolean;
  /** The advisor's next control submits or revises the paper. */
  submitting: boolean;
  /** The tutorial asks for a shared reading to strengthen the first result. */
  strengthening?: boolean;
}): LessonStep {
  if (s.done) return 7;
  const p = s.project;
  if (!p) return 1;
  if (p.status === "review") return 6;
  if (s.submitting) return 5;
  if (p.readings === 0) return 2;
  if ((!s.evidenceSeen || s.strengthening) && p.status === "active") return 3;
  return 4;
}
