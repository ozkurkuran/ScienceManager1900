import { describe, expect, test } from "vitest";
import { createWorld, projectView, step, type View } from "../packages/engine";
import { weeklyProgress } from "../apps/web/src/game/weeklyProgress";
import {
  byDate,
  cashSpan,
  eventful,
  firstAction,
  mergeReports,
  nextExpected,
  weekEvents,
  weeklyCash,
} from "../apps/web/src/game/weekEvents";
import { runwayTone } from "../apps/web/src/game/runwayTone";
import { burn } from "../packages/engine";
import { runway } from "../apps/web/src/game/selectors";

const open = { type: "open", d: 0, m: 0, q: 0 } as const;

/** Plays `weeks` weeks and returns one weekly report per week. */
function play(weeks: number) {
  const w = step(createWorld(), open);
  const views: View[] = [structuredClone(projectView(w, 0))];
  for (let i = 0; i < weeks; i++) {
    step(w);
    views.push(structuredClone(projectView(w, 0)));
  }
  const reports = views.slice(1).map((v, i) => weeklyProgress(views[i], v));
  return { views, reports, last: views[views.length - 1] };
}

describe("week summary events", () => {
  test("a quiet first week has only routine progress and is not eventful", () => {
    const { reports, views } = play(1);
    const events = weekEvents(reports[0], views[1]);
    expect(events.every((e) => e.type === "progress" || e.type === "readings" || e.type === "news")).toBe(true);
    if (events.every((e) => e.type === "progress")) expect(eventful(events)).toBe(false);
  });

  test("readings become dated notebook events with evidence before and after", () => {
    const { reports, last } = play(30);
    const period = mergeReports(reports)!;
    const readings = weekEvents(period, last).filter((e) => e.type === "readings");
    expect(readings.length).toBeGreaterThan(0);
    const total = readings.reduce((n, e) => n + (e.type === "readings" ? e.values.length : 0), 0);
    expect(total).toBe(period.projects.find((p) => p.q === 0)!.results);
    const first = readings[0];
    if (first.type !== "readings") throw Error();
    expect(first.prior).toBe(0);
    expect(first.before).toBe("insufficient");
    expect(["notebook", "publish"]).toContain(first.target);
    expect(eventful(readings)).toBe(true);
  });

  test("merging weekly reports covers the whole period and sums cash", () => {
    const { reports, views, last } = play(6);
    const period = mergeReports(reports)!;
    expect(period.from).toBe(reports[0].from);
    expect(period.to).toBe(last.t);
    expect(period.cashChange).toBe(last.lab.cash - views[0].lab.cash);
    expect(mergeReports([])).toBeUndefined();
    const direct = weeklyProgress(views[0], last);
    expect(period.projects[0].results).toBe(direct.projects[0].results);
    expect(period.projects[0].previousEffort).toBe(direct.projects[0].previousEffort);
  });

  test("weekly cash bars come from the ledger and add up to the change", () => {
    const { reports, last } = play(5);
    const period = mergeReports(reports)!;
    const bars = weeklyCash(last, period.from, period.to);
    expect(bars.map((b) => b.week)).toEqual([1, 2, 3, 4, 5].map((n) => period.from + n - 1));
    expect(bars.reduce((s, b) => s + b.amount, 0)).toBe(period.cashChange);
    reports.forEach((r, i) => expect(bars[i].amount).toBe(r.cashChange));
  });

  test("cash before is derived from the change and runways use today's burn", () => {
    const { reports, views } = play(1);
    const span = cashSpan(views[1], reports[0]);
    expect(span.before).toBe(views[0].lab.cash);
    expect(span.after).toBe(views[1].lab.cash);
    expect(span.runwayAfter).toBe(runway(views[1].lab.cash, burn(views[1].lab)));
    expect(span.runwayBefore).toBe(runway(views[0].lab.cash, burn(views[1].lab)));
  });

  test("next expected result uses the research plan", () => {
    const { last } = play(1);
    const next = nextExpected(last);
    expect(next?.q).toBe(0);
    expect(next?.weeks).toBeGreaterThan(0);
  });

  test("groups are newest first and the action is the newest actionable event", () => {
    const base = { target: "notebook" as const, action: false, q: 0 };
    const events = [
      { ...base, type: "progress" as const, key: "a", week: 3, from: 0, to: 1 },
      { ...base, type: "stalled" as const, key: "b", week: 5, reason: "broken" as const, target: "workshop" as const, action: true },
      { ...base, type: "review" as const, key: "c", week: 3, remaining: 2 },
    ];
    expect(byDate(events).map((g) => g.week)).toEqual([5, 3]);
    expect(byDate(events)[1].events.map((e) => e.key)).toEqual(["a", "c"]);
    expect(firstAction(events)?.target).toBe("workshop");
    expect(eventful(events)).toBe(true);
    expect(eventful([events[0], events[2]])).toBe(false);
  });
});

describe("runway tone (rule 7)", () => {
  test("thresholds", () => {
    expect(runwayTone(0)).toBe("danger");
    expect(runwayTone(2)).toBe("danger");
    expect(runwayTone(3)).toBe("warn");
    expect(runwayTone(6)).toBe("warn");
    expect(runwayTone(7)).toBe("ok");
    expect(runwayTone(null)).toBe("ok");
  });
});
