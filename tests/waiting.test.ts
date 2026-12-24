import { beforeAll, expect, test } from "vitest";
import {
  choreBit,
  createWorld,
  legalActions,
  member,
  PACE_CAPS,
  PACE_YEAR,
  projectView,
  step,
  yearAt,
  type View,
} from "../packages/engine";
import type { Command, World } from "../packages/contracts";
import { pendingDecisions } from "../apps/web/src/game/selectors";
import { waitingDecisions } from "../apps/web/src/game/waiting";

let base: World;
beforeAll(() => {
  const w = createWorld("pace", 1, true, true, [0]);
  step(w, { type: "delegate", i: PACE_YEAR - 1, m: 0, x: 1 });
  step(w);
  base = w;
}, 60000);

/** A career of twenty years in which nothing is left undone. */
function settled(): World {
  const w = structuredClone(base);
  const l = w.labs[0];
  expect(yearAt(w.t)).toBe(PACE_YEAR);
  l.cash = 900000;
  l.projects = l.projects.filter((p) => p.status === "published");
  if (l.history) l.history.pending = [];
  if (l.council) l.council.students = [];
  if (l.features?.chapters?.now) l.features.chapters.now.pick = 0;
  for (const r of l.science?.identity ?? []) if (r.status === "proposed") r.status = "accepted";
  if (l.features?.stories) delete l.features.stories.pending;
  for (const r of l.features?.bonds?.letters ?? []) if (r.due !== undefined) r.x ??= 0;
  delete l.life?.invitation;
  for (const z of l.devices) Object.assign(z, { broken: false, condition: 100 });
  for (const i of l.staff.filter(Boolean)) {
    const p = member(l.institute, i);
    p.contract = w.t + 100;
    delete p.offer;
  }
  // Disputes over published results have a page of their own; answered ones do not wait.
  w.papers = w.papers.filter((p) => p.a === 0);
  return w;
}
const see = (w: World): [View, Command[]] => {
  const v = projectView(w, 0);
  return [v, legalActions(v)];
};
const waiting = (w: World) => waitingDecisions(...see(w));

test("news and mere options do not wait for the player", () => {
  const w = settled();
  const [v, acts] = see(w);
  expect(v.lab.inbox.length).toBeGreaterThan(20);
  expect(v.available.length).toBeGreaterThan(5);
  expect(acts.some((c) => c.type === "open")).toBe(true);
  expect(waitingDecisions(v, acts)).toEqual([]);
});

test("each decision is counted once, on the page where it is taken", () => {
  const w = settled();
  const l = w.labs[0];
  l.devices[0].broken = true;
  l.cash = 100;
  const pages = waiting(w).map((x) => [x.id, x.path]);
  expect(pages).toEqual([
    ["broken-0", "/devices/workshop"],
    ["low", "/finance"],
  ]);
});

test("a finished measurement waits until its paper is sent", () => {
  const w = structuredClone(base);
  let sent = false;
  for (let n = 0; n < 200 && !sent; n++) {
    const [v, acts] = see(w);
    const project = waitingDecisions(v, acts).find((x) => x.id.startsWith("project-"));
    const submit = project && acts.find((c) => c.type === "submit" && "project-" + c.q === project.id);
    if (project && submit) {
      expect(project.path).toBe("/research");
      step(w, submit);
      expect(waiting(w)).not.toContainEqual(project);
      sent = true;
    } else {
      const open = acts.find((c) => c.type === "open" && c.m === 0);
      step(w, open && !v.lab.projects.some((p) => p.status === "active") ? open : undefined);
    }
  }
  expect(sent).toBe(true);
});

test("the yearly agenda is one decision, and a chapter waits for its goal", () => {
  const w = settled();
  const l = w.labs[0];
  l.history = { pending: [168, 169] } as unknown as NonNullable<typeof l.history>;
  const v = { ...projectView(w, 0), lab: l, renewed: true } as View;
  l.features = { ...l.features, chapters: { done: [], now: { stage: 0 } } } as unknown as typeof l.features;
  expect(waitingDecisions(v, []).map((x) => [x.id, x.path])).toEqual([
    ["agenda", "/"],
    ["chapter", "/goals"],
  ]);
  expect(waitingDecisions({ ...v, over: true }, [])).toEqual([]);
});

test("jobs handed to the team do not wait, unless the team cannot pay for them", () => {
  const w = settled();
  const l = w.labs[0];
  l.devices[0].broken = true;
  const slot = l.staff.find(Boolean)!;
  member(l.institute, slot).offer = { lab: 1, due: w.t + 6 };
  const ids = () => pendingDecisions(...see(w)).map((d) => d.id);
  expect(ids()).toEqual(["broken-0", "offer-" + slot]);

  step(w, { type: "pace", m: choreBit("service"), n: PACE_CAPS[3] });
  expect(ids()).toEqual(["offer-" + slot]);
  l.features!.pace!.on |= choreBit("offers");
  expect(ids()).toEqual([]);

  // The yearly budget is used up: the engine leaves the job, so it is the player's again.
  l.features!.pace!.now.spent = PACE_CAPS[3];
  expect(ids()).toEqual(["broken-0", "offer-" + slot]);
});

test("a proposed scientific title waits on the career page until it is answered", () => {
  const w = settled();
  const l = w.labs[0];
  const v = { ...projectView(w, 0), lab: l } as View;
  const propose = (status: string) =>
    void (l.science = { ...l.science, identity: [{ status }] } as unknown as typeof l.science);
  propose("proposed");
  expect(waitingDecisions(v, []).map((x) => [x.id, x.path])).toEqual([["title", "/career"]]);
  propose("accepted");
  expect(waitingDecisions(v, [])).toEqual([]);
});
