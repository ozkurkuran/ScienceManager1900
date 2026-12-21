import type { Command, Project } from "../../../../packages/contracts";
import {
  journalFor,
  deviceGroup,
  ownReadingGroup,
  reviewCriteria,
  reviewRiskFactors,
  type View,
} from "../../../../packages/engine";

export function journalAssessment(v: View, p: Project, j: number) {
  const criteria = reviewCriteria(v.science, { ...p, revised: false }, j);
  const factors = reviewRiskFactors({...p,historic:journalFor(v.lab,j)}, j);
  return { criteria, factors, high: !!v.campaign && factors.risk >= 0.2 };
}

export function researchOptions(v: View, p: Project, acts: Command[]) {
  const available = acts.filter((c) => c.q === p.q);
  const groups = new Set(p.data.map((r) => r.g));
  return {
    shared: available.some((c) => c.type === "shared") && !groups.has("common"),
    facility: available.some((c) => c.type === "facilityBooking"),
    retool: available.find(
      (c) =>
        c.type === "retool" &&
        c.d !== undefined &&
        !groups.has(deviceGroup(v.lab, c.d)),
    ),
    ownReadingAddsGroup:
      (p.d === -1 || (!!v.lab.devices[p.d] && !v.lab.devices[p.d].broken)) &&
      !groups.has(ownReadingGroup(v.lab, p)),
  };
}
