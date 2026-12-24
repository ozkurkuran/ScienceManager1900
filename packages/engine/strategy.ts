import type { Lab } from "../contracts";
import { countFields, topicFieldIndex } from "./topicIndex";

// Recruiting opens options. Only doing research changes the institute's focus.
export function focused(l: Lab, q: number) {
  return !!l.openFields && l.projects.every((p) => topicFieldIndex[p.q] === topicFieldIndex[q]);
}

// Count completed work, so hiring or opening and cancelling a project cannot
// inflate a grant or leave a team larger than its limit.
export function researchScale(l: Lab) {
  if (!l.openFields) return { teamLimit: 7, grantFactor: 1 };
  // A joint paper also counts for the nearby field it was credited to.
  let published = 0;
  for (const p of l.projects) {
    if (p.status !== "published") continue;
    published |= 1 << topicFieldIndex[p.q];
    if (p.joint !== undefined) published |= 1 << p.joint;
  }
  const extra = Math.max(0, countFields(published) - 1);
  const instituteBonus = l.institute.level >= 3 ? 1 : 0;
  return { teamLimit: 3 + extra + instituteBonus, grantFactor: (10 + extra) / 10 };
}
