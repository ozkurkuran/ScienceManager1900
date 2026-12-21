import { expect, test } from "vitest";
import { knowledgeStatus } from "../apps/web/src/game/knowledge";
import type { View } from "../packages/engine";

const paper = (a: number, t: number, p: number, verification = false) => ({
  a, t, p, q: 7, j: 0, groups: 2, refs: [], verification,
});
const view = (papers: ReturnType<typeof paper>[]) => ({ papers }) as unknown as View;

test("knowledge status follows each institute's latest public paper", () => {
  expect(knowledgeStatus(view([]), 7)).toBeNull();
  expect(knowledgeStatus(view([paper(1, 5, 0.9)]), 7)).toBe("public");
  expect(knowledgeStatus(view([paper(1, 5, 0.9), paper(2, 9, 0.97, true)]), 7)).toBe("verified");
  expect(knowledgeStatus(view([paper(1, 5, 0.9), paper(2, 9, 0.05)]), 7)).toBe("disputed");
  expect(
    knowledgeStatus(view([paper(1, 5, 0.9), paper(2, 9, 0.05), paper(3, 12, 0.02)]), 7),
  ).toBe("refuted");
  expect(knowledgeStatus(view([paper(2, 9, 0.05)]), 7)).toBe("negative");
  // A lab that later contradicts its own earlier finding counts once.
  expect(knowledgeStatus(view([paper(1, 5, 0.9), paper(1, 9, 0.05)]), 7)).toBe("negative");
});
