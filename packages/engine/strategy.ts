import type { Lab } from "../contracts";
import { disciplines, pilot } from "../content";

const field = (q: number) => pilot[q].key.slice(0, 3);

// Recruiting opens options. Only doing research changes the institute's focus.
export function focused(l: Lab, q: number) {
  return !!l.openFields && l.projects.every((p) => field(p.q) === field(q));
}

// Count completed work, so hiring or opening and cancelling a project cannot
// inflate a grant or leave a team larger than its limit.
export function researchScale(l: Lab) {
  if (!l.openFields) return { teamLimit: 7, grantFactor: 1 };
  // A joint paper also counts for the nearby field it was credited to.
  const published = new Set(
    l.projects
      .filter((p) => p.status === "published")
      .flatMap((p) =>
        p.joint === undefined ? [field(p.q)] : [field(p.q), disciplines[p.joint]],
      ),
  );
  const extra = Math.max(0, published.size - 1);
  const instituteBonus = l.institute.level >= 3 ? 1 : 0;
  return { teamLimit: 3 + extra + instituteBonus, grantFactor: (10 + extra) / 10 };
}
