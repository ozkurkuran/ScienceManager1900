import { describe, expect, test } from "vitest";
import { splitRoute } from "../apps/web/src/routeQuery";
import { projectTabParam } from "../apps/web/src/ui/grafik/projectModel";
import { boardFor } from "../apps/web/src/ui/grafik/routes";
import { eventRoute, type WeekEvent } from "../apps/web/src/game/weekEvents";

describe("hash route query", () => {
  test("splits the path from the query", () => {
    const { path, query } = splitRoute("/research/3?tab=publish");
    expect(path).toBe("/research/3");
    expect(query.get("tab")).toBe("publish");
  });

  test("a route without a query keeps its path and an empty query", () => {
    const { path, query } = splitRoute("/devices/market");
    expect(path).toBe("/devices/market");
    expect([...query]).toEqual([]);
  });

  test("an empty path falls back to the lab", () => {
    expect(splitRoute("").path).toBe("/");
    expect(splitRoute("?tab=publish").path).toBe("/");
  });

  test("board lookup ignores the query", () => {
    expect(boardFor("/research/3?tab=publish")).toBe("Proje");
    expect(boardFor("/inbox?x=1")).toBe("GelenKutusu");
  });
});

describe("project tab deep link", () => {
  test("desktop accepts the three desk tabs only", () => {
    expect(projectTabParam("publish", false)).toBe("publish");
    expect(projectTabParam("strengthen", false)).toBe("strengthen");
    expect(projectTabParam("decisions", false)).toBe("decisions");
    expect(projectTabParam("notebook", false)).toBeNull();
    expect(projectTabParam("file", false)).toBeNull();
  });

  test("phones also accept the notebook and the file", () => {
    expect(projectTabParam("notebook", true)).toBe("notebook");
    expect(projectTabParam("file", true)).toBe("file");
  });

  test("missing or unknown values select nothing", () => {
    expect(projectTabParam(null, false)).toBeNull();
    expect(projectTabParam("toString", true)).toBeNull();
  });
});

describe("week summary links", () => {
  const base = { key: "k", week: 3, action: false };
  const status = (target: WeekEvent["target"]): WeekEvent => ({ ...base, target, type: "status", q: 2, status: "active" });

  test("publish opens the project's Publish tab", () => {
    expect(eventRoute(status("publish"), false)).toBe("/research/2?tab=publish");
    expect(eventRoute(status("publish"), true)).toBe("/research/2?tab=publish");
  });

  test("notebook is the desktop page and a tab on phones", () => {
    expect(eventRoute(status("notebook"), false)).toBe("/research/2");
    expect(eventRoute(status("notebook"), true)).toBe("/research/2?tab=notebook");
  });

  test("inbox and workshop keep their pages", () => {
    expect(eventRoute(status("inbox"), false)).toBe("/inbox");
    expect(eventRoute(status("workshop"), true)).toBe("/devices/workshop");
  });
});
