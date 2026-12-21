import { describe, expect, it } from "vitest";
import { catalog } from "../packages/content/index";
import { specifications } from "../packages/content/equipment";
import { instruments } from "../packages/content/instruments";
import { deviceFamily } from "../apps/web/src/components/deviceArt";
import { drawDevice, hasDeviceShape } from "../apps/web/src/components/pixel";

const models = [...new Set<number>([
  ...Object.keys(catalog.names).map(Number),
  ...specifications.keys(),
  ...Object.keys(instruments).map(Number),
])];
const signature = (model: number) => {
  const cells: string[] = [];
  drawDevice((x, y, w, h, c) => cells.push(`${x},${y},${w},${h},${c}`), model, 28, 42, false);
  return cells.join(";");
};

describe("device art", () => {
  it("gives every catalogue instrument its own silhouette", () => {
    expect(models.filter((m) => !hasDeviceShape(m))).toEqual([]);
  });
  it("draws no two instruments identically", () => {
    // Older hand-placed sprites may share a silhouette on purpose; the new families may not.
    const seen = new Map<string, number>();
    const twins: string[] = [];
    for (const m of models) {
      const key = signature(m);
      const other = seen.get(key);
      if (other !== undefined && (deviceFamily(m) || deviceFamily(other))) twins.push(`${other}=${m}`);
      seen.set(key, m);
    }
    expect(twins).toEqual([]);
  });
});
