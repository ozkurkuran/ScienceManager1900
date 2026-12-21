import type { Lab } from "../../../../packages/contracts";
import { burn } from "../../../../packages/engine";
import { runway } from "./selectors";

/** What an action changes about the lab's weekly costs, for a runway preview. */
export type Change = {
  /** One-off payment taken from cash now. */
  cost?: number;
  /** Staff slot that joins the institute (hiring or recruiting). */
  hire?: number;
  /** Device model that joins the laboratory (buying). */
  buy?: number;
  /** A new project opened by one researcher (starting research). */
  open?: { q: number; d: number; m: number; lead: number };
  /** A researcher who joins a running project (topic q). */
  join?: { q: number; slot: number };
};

/**
 * Cash runway after an action, with the game's real weekly burn: the lab is
 * copied with the change applied, so salaries, idle surcharges, overhead and
 * running costs follow the engine formula instead of an approximation.
 */
export function runwayAfter(l: Lab, change: Change): number | null {
  let staff = l.staff;
  let projects = l.projects;
  if (change.hire !== undefined && !staff.includes(change.hire)) staff = [...staff, change.hire];
  const devices =
    change.buy === undefined ? l.devices : [...l.devices, { model: change.buy, x: 0, y: 0, epoch: 0, broken: false }];
  if (change.open) {
    const { q, d, m, lead } = change.open;
    projects = [
      ...projects,
      { q, d, m, team: [lead], effort: 0, data: [], status: "active", due: 0, j: -1, revised: false },
    ];
  }
  if (change.join) {
    const { q, slot } = change.join;
    projects = projects.map((p) =>
      p.status === "active" && p.q === q && !p.team.includes(slot) ? { ...p, team: [...p.team, slot] } : p,
    );
  }
  const next: Lab = { ...l, cash: l.cash - (change.cost ?? 0), staff, projects, devices };
  return runway(next.cash, burn(next));
}
