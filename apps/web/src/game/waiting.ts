import type { Command } from "../../../../packages/contracts";
import { invitationTerms, scientificCorrespondences, type View } from "../../../../packages/engine";
import { ready } from "./advance";
import { pendingCall } from "./delegation";
import { pendingDecisions, type Decision } from "./selectors";

/** Something that stays undone until the player decides, and the menu page where that happens. */
export type Waiting = { id: string; path: string };

const PAGE: Record<Decision["kind"], string> = {
  broken: "/devices/workshop",
  revision: "/research",
  lowCash: "/finance",
  offer: "/staff",
  contract: "/staff",
};
/** From this week the historical agenda is announced (same week as in the engine). */
const AGENDA_FROM = 16;

/** Projects that stand still: ready for a journal, paused, or held up by a funding call. */
function projects(v: View, acts: Command[]): Waiting[] {
  const call = pendingCall(v.lab)?.q;
  return v.lab.projects
    .filter(
      (p) =>
        p.q === call ||
        (p.status === "paused" && acts.some((c) => c.type === "resume" && c.q === p.q)) ||
        (ready(v, p) && acts.some((c) => c.type === "submit" && c.q === p.q)),
    )
    .map((p) => ({ id: "project-" + p.q, path: "/research" }));
}

/** Letters, meetings and choices about people and the year. */
function correspondence(v: View, acts: Command[]): Waiting[] {
  const { features, history } = v.lab;
  const open: [string, unknown][] = [
    ["visit", invitationTerms(v.lab)],
    // One agenda for the year, however many records are on it.
    ["agenda", v.t >= AGENDA_FROM && history?.pending.length],
    ["graduate", acts.some((c) => c.type === "retain")],
    ["rescue", v.renewed && features?.rescue?.open],
    ["story", v.renewed && features?.stories?.pending],
    ["letter", v.renewed && features?.bonds?.letters.some((r) => r.due !== undefined && r.x === undefined)],
  ];
  // A graduate is kept or placed on the council page, the rest is answered at home.
  return open.filter(([, waits]) => waits).map(([id]) => ({ id, path: id === "graduate" ? "/council" : "/" }));
}

/**
 * Every decision that waits for the player, for the badges of both interfaces.
 * Options that are merely available, unread news and jobs handed to the team are not here.
 */
export function waitingDecisions(v: View, acts: Command[]): Waiting[] {
  if (v.over) return [];
  const chapter = v.renewed ? v.lab.features?.chapters?.now : undefined;
  return [
    ...pendingDecisions(v, acts).map((d) => ({ id: d.id, path: PAGE[d.kind] })),
    ...projects(v, acts),
    ...correspondence(v, acts),
    ...(chapter && chapter.pick === undefined ? [{ id: "chapter", path: "/goals" }] : []),
    // A proposed scientific title is accepted or declined on the career page.
    ...(v.lab.science?.identity?.some((r) => r.status === "proposed") ? [{ id: "title", path: "/career" }] : []),
    ...scientificCorrespondences(v)
      .filter((item) => !item.expired && !item.record.decision)
      .map((item) => ({ id: "dispute-" + item.record.id, path: "/career" })),
  ];
}
