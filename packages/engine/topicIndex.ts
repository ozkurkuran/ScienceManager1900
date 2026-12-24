import { disciplines, pilot } from "../content";

const positions = new Map(disciplines.map((code, i) => [code, i]));
/** Position of every topic's field in the registry. The weekly rules read it for each project, so it is worked out once. */
export const topicFieldIndex: readonly number[] = pilot.map((p) => positions.get(p.key.slice(0, 3)) ?? -1);

/** How many different fields a bit set holds. The registry has fewer than 32 fields, so one number is enough. */
export function countFields(set: number): number {
  let count = 0;
  for (let rest = set; rest; rest &= rest - 1) count++;
  return count;
}
