import type { Command, Lab, Project } from "../contracts";

import { member } from "./academy";

export const programFees = {
  blind: 0,
  preprint: 2000,
  openAccess: 5000,
  scholarship: 0,
  basicCall: 0,
  facilityCall: 0,
  declaration: 0,
  withdrawCall: 0,
  audit: 3500,
  outreach: 4500,
  facilityBooking: 6800,
};
export type Program = keyof typeof programFees;
export const programAction = (type: string): type is Program =>
  Object.hasOwn(programFees, type);
export const protectedWeek = (lab: Lab, t: number) =>
  t <= (lab.safeUntil ?? -1);
export const callAmount = { basicCall: 18000, facilityCall: 24000 };
export const outreachBonus = (lab: Lab) => (lab.trust ?? 0) * 2000;

export function programActions(
  l: Lab,
  t: number,
  add: (type: string, args: Partial<Command>, price: number) => void,
) {
  const offer = (type: Program, q?: number) =>
    add(type, q === undefined ? {} : { q }, programFees[type]);
  if (!protectedWeek(l, t)) offer("audit");
  if ((l.outreachUntil ?? 0) <= t && (l.trust ?? 0) < 5) offer("outreach");
  for (const p of l.projects) {
    const q = p.q;
    if (
      p.status === "published" &&
      p.royalty &&
      p.scholarship === undefined &&
      l.cash >= p.royalty &&
      l.staff.some((i) => member(l.institute, i).skill < 20)
    )
      offer("scholarship", q);
    if (p.status !== "active") continue;
    if (!p.blind && !p.effort && !p.data.length) add("blind", { q, x: 1 }, 0);
    if (p.data.length && !l.preprints?.includes(q)) offer("preprint", q);
    if (!p.openAccess) offer("openAccess", q);
    if (!l.call && (l.nextCall ?? 0) <= t && !l.fundedTopics?.includes(q)) {
      if (!p.data.length) offer("basicCall", q);
      if (
        p.d >= 0 &&
        l.devices.length >= 2 &&
        (l.cash >= programFees.facilityBooking ||
          p.reservedUntil ||
          p.data.some((r) => r.g.startsWith("center/")))
      )
        offer("facilityCall", q);
    }
    if (l.call?.q === q) offer("withdrawCall", q);
    if (l.call?.q === q && l.call.approval === undefined)
      offer("declaration", q);
    if (
      p.d >= 0 &&
      !p.reservedUntil &&
      !l.projects.some((x) => x.reservedUntil)
    )
      offer("facilityBooking", q);
  }
}
export function applyProgram(
  l: Lab,
  p: Project | undefined,
  t: number,
  type: Program,
  book: (kind: string, n: number) => void,
) {
  if (programFees[type]) {
    book(type, -programFees[type]);
    if (p?.spent !== undefined) p.spent += programFees[type];
  }
  switch (type) {
    case "audit":
      l.auditWeek = t + 1;
      l.safeUntil = t + 52;
      return;
    case "outreach":
      l.trust = (l.trust ?? 0) + 1;
      l.outreachUntil = t + 52;
      return;
  }
  if (!p) throw Error("Missing project");
  switch (type) {
    case "blind":
      p.blind = true;
      break;
    case "preprint":
      p.announced=t;
      (l.preprints ??= []).push(p.q);
      l.rep++;
      break;
    case "openAccess":
      p.openAccess = true;
      break;
    case "scholarship": {
      const candidates = l.staff
        .map((i) => member(l.institute, i))
        .sort((a, b) => a.skill - b.skill);
      const recipient = candidates[0];
      recipient.skill = Math.min(20, recipient.skill + 2);
      p.scholarship = recipient.id;
      book(type, -p.royalty!);
      break;
    }
    case "basicCall":
    case "facilityCall":
      l.call = { q: p.q, type };
      break;
    case "withdrawCall":
      delete l.call;
      break;
    case "declaration":
      l.call!.approval = t + 2;
      break;
    case "facilityBooking":
      p.reservedUntil = t + 2;
      break;
  }
}
export function callRequirements(type: NonNullable<Lab["call"]>["type"], p: Project) {
  return {
    missingReadings: type === "basicCall" ? Math.max(0, 3 - p.data.length) : 0,
    missingFacility: type === "facilityCall" && !p.data.some((r) => r.g.startsWith("center/")),
  };
}

export function settleCall(
  l: Lab,
  t: number,
  book: (kind: string, n: number) => void,
) {
  const call = l.call;
  if (!call || call.approval === undefined || call.approval > t) return;
  const p = l.projects.find((p) => p.q === call.q);
  if (!p) return;
  const { missingReadings, missingFacility } = callRequirements(call.type, p);
  if (missingReadings || missingFacility) return;
  book(call.type, callAmount[call.type]);
  (l.fundedTopics ??= []).push(call.q);
  l.nextCall = t + 52;
  delete l.call;
}
