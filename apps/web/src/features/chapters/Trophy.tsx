import type { ReactNode } from "react";
import type { ChapterGoal } from "../../../../../packages/engine";

const INK = "#2a2018";
const line = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Drawn on a 64×64 field, standing on y = 54. */
const SHAPES: Record<ChapterGoal, ReactNode> = {
  priority: (
    <g {...line}>
      <path fill="#d9a441" d="M44 8 24 40l-2 9 8-5L50 12z" />
      <path fill="#f3dc9a" d="M24 40l-2 9 8-5z" />
      <path fill="none" d="M12 52q10-5 20 0t20 0" />
    </g>
  ),
  fresh: (
    <g {...line}>
      <circle cx="32" cy="27" r="16" fill="#3f6478" />
      <path fill="none" stroke="#f3dc9a" d="M18 22q14 8 28 0M18 33q14-8 28 0M32 11v32" />
      <path fill="none" stroke="#c9973a" strokeWidth="3" d="M20 10a21 21 0 1 0 25 34" />
      <path fill="#8a5a34" d="M29 45h6v5h9v4H20v-4h9z" />
    </g>
  ),
  verify: (
    <g {...line}>
      <path fill="#d9a441" d="M30 14h4v34h-4z" />
      <path fill="none" d="M12 18h40M12 18 6 34M12 18l6 16M52 18l-6 16M52 18l6 16" />
      <path fill="#f3dc9a" d="M5 34h14q-1 7-7 7t-7-7zM45 34h14q-1 7-7 7t-7-7z" />
      <circle cx="32" cy="12" r="4" fill="#f3dc9a" />
      <path fill="#8a5a34" d="M20 48h24v6H20z" />
    </g>
  ),
  rigor: (
    <g {...line}>
      <circle cx="32" cy="32" r="19" fill="#d9a441" />
      <circle cx="32" cy="32" r="14" fill="#fbf4df" />
      <path fill="none" d="M32 22v10l7 5M32 20v1M44 32h-1M32 44v-1M20 32h1" />
      <path fill="#c9973a" d="M28 7h8v6h-8z" />
    </g>
  ),
  top: (
    <g {...line}>
      <path fill="none" stroke="#3f6a3c" strokeWidth="3" d="M30 52Q10 44 14 14M34 52q20-8 16-38" />
      {[16, 25, 34, 43].map((y) => (
        <g key={y} fill="#6d9a58">
          <ellipse cx={15 + (y - 16) / 5} cy={y} rx="7" ry="3.4" transform={`rotate(-38 ${15 + (y - 16) / 5} ${y})`} />
          <ellipse cx={49 - (y - 16) / 5} cy={y} rx="7" ry="3.4" transform={`rotate(38 ${49 - (y - 16) / 5} ${y})`} />
        </g>
      ))}
      <path fill="#b4532a" d="m26 48 6 4 6-4v7l-6-3-6 3z" />
    </g>
  ),
  breadth: (
    <g {...line}>
      <circle cx="32" cy="32" r="20" fill="#d9a441" />
      <circle cx="32" cy="32" r="15" fill="#fbf4df" />
      <path fill="#b4532a" d="m32 19 4 13h-8z" />
      <path fill="#3f6478" d="m32 45 4-13h-8z" />
      <circle cx="32" cy="32" r="2" fill={INK} />
    </g>
  ),
  school: (
    <g {...line}>
      <path fill="#a9793f" d="M18 20q0-9 5-11l4 4h10l4-4q5 2 5 11v18q0 9-14 9T18 38z" />
      <circle cx="26" cy="23" r="5.5" fill="#fbf4df" />
      <circle cx="38" cy="23" r="5.5" fill="#fbf4df" />
      <circle cx="26" cy="23" r="1.8" fill={INK} />
      <circle cx="38" cy="23" r="1.8" fill={INK} />
      <path fill="#e2b866" d="m30 28 2 4 2-4z" />
      <path fill="none" d="M26 37q3 3 6 0 3 3 6 0" />
      <path fill="#6a4226" d="M18 47h28v7H18z" />
    </g>
  ),
  modern: (
    <g {...line}>
      <path fill="#cfe3ea" d="M32 9 52 44H12z" />
      <path fill="#ffffff" d="M32 9 38 44H12z" opacity=".55" />
      <path fill="none" d="M4 30h16" />
      <path fill="none" stroke="#b4532a" d="m44 30 16-3" />
      <path fill="none" stroke="#d9a441" d="m45 33 16 1" />
      <path fill="none" stroke="#3f6478" d="m47 36 13 5" />
      <path fill="#6a4226" d="M9 46h46v7H9z" />
    </g>
  ),
  lead: (
    <g {...line}>
      <path fill="none" strokeWidth="3" d="M19 14H9q0 14 13 15M45 14h10q0 14-13 15" />
      <path fill="#cdd5da" d="M18 9h28q0 25-11 27v8h-6v-8Q18 34 18 9z" />
      <path fill="#f4f7f8" stroke="none" d="M22 12h5q0 14 4 20-9-4-9-20z" />
      <path fill="#6a4226" d="M20 45h24v9H20z" />
    </g>
  ),
  cited: (
    <g {...line}>
      <path fill="#7a2a26" d="M14 12h32q4 0 4 4v36H18q-4 0-4-4z" />
      <path fill="#fbf4df" d="M18 46h32v6H18q-4 0-4-3t4-3z" />
      <path fill="none" stroke="#e2b866" strokeWidth="2" d="M21 18h22v20H21zM27 25h10M27 31h10" />
    </g>
  ),
  prize: (
    <g {...line}>
      <path fill="#3f6478" d="m18 6 9 22 5-3-7-19z" />
      <path fill="#b4532a" d="m46 6-9 22-5-3 7-19z" />
      <circle cx="32" cy="38" r="15" fill="#e2b866" />
      <circle cx="32" cy="38" r="10.5" fill="#d9a441" />
      <path fill="#fbf4df" d="m32 30 2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z" />
    </g>
  ),
};

/** The object a reached chapter goal leaves on the shelf. */
export function Trophy({ goal, label }: { goal: ChapterGoal; label?: string }) {
  return (
    <svg className="ch-trophy" viewBox="0 0 64 60" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {SHAPES[goal]}
    </svg>
  );
}
