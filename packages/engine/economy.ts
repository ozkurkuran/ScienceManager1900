import {journalPolicy} from "./historical";
import policy from "../content/economy.json";
import { b } from "../content";
import type { Lab, Project } from "../contracts";
import { evidence } from "./math";
import { incomeFactor, royaltyFactor, standingGrant } from "./edition";
import { patentFactor } from "./society";
export { policy };
export const strategyNames = [
  "Temkinli|Prudent",
  "Dengeli|Balanced",
  "Büyüme|Growth",
];
export function reviewDiscount(p: number, groups: number) {
  const positive = groups >= 2 ? (p - (b.strong - 0.15)) / 0.15 : 0;
  return 0.12 * Math.min(1, Math.max(0, positive, (0.25 - p) / 0.15));
}
export function reviewRiskFactors(p: Project, j: number) {
  const { p: support, groups } = evidence(p.data);
  const journalPenalty = 0.04 * j + (p.historic===undefined?0:journalPolicy(p.historic).risk/100);
  const singleGroupPenalty = groups < 2 ? 0.09 : 0;
  const evidenceDiscount = reviewDiscount(support, groups);
  const readingDiscount = Math.min(0.08, p.data.length * 0.008);
  const risk = Math.max(
    0.025,
    policy.reviewRisk + journalPenalty + singleGroupPenalty - evidenceDiscount - readingDiscount,
  );
  return { risk, groups, journalPenalty, singleGroupPenalty, evidenceDiscount, readingDiscount };
}
export function reviewRisk(p: Project, j: number) {
  return reviewRiskFactors(p, j).risk;
}
export function paperPay(
  p: Project,
  j: number,
  modern: boolean,
  scaled = false,
  year = 1900,
  lab?: Lab,
) {
  if (scaled)
    return Math.round(
      b.royalty[j] * royaltyFactor(p.data) * patentFactor(true, year) * incomeFactor(lab, year),
    );
  const e = evidence(p.data);
  return Math.round(
    b.royalty[j] * (modern && e.p < b.pre && e.p >= 0.1 ? policy.awardWeak : 1),
  );
}
export function eligible(l: Lab, i: number) {
  const s = l.institute;
  if (!i && l.grants[0] === 0) return 1;
  return Math.min(
    0.92,
    (i ? policy.competitiveGrant : policy.baseGrant) +
      (l.standing === undefined
        ? Math.min(l.rep, 25) * policy.repBonus
        : standingGrant(l)) *
        (i ? 1 : 0.25) +
      Math.min(2, s.partners.filter((n) => n > 0).length) *
        policy.partnershipBonus,
  );
}
