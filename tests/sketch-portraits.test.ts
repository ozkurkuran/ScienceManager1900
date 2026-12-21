import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import credits from "../apps/web/src/portraits/credits.json";
import { historicalProfiles } from "../packages/engine";
import { sketchName } from "../apps/web/src/ui/grafik/sketchData";

const dir = "apps/web/src/portraits/";
describe("sketch portraits", () => {
  it("are vector drawings, not embedded rasters", () => {
    const files = readdirSync(dir).filter((f) => f.endsWith(".svg"));
    expect(files.length).toBeGreaterThan(50);
    for (const f of files) {
      const svg = readFileSync(dir + f, "utf8");
      expect(svg.startsWith("<svg ")).toBe(true);
      expect(svg).not.toMatch(/<image|data:image|<script/i);
    }
    // Reads 4 MB of SVG; the full parallel suite can push it past the 5 s default.
  }, 30000);
  it("are found for historical staff and absent for others", () => {
    const by = (name: string) => historicalProfiles.find((p) => p.name === name)!.id;
    expect(sketchName(by("Albert Einstein"))).toBe("Albert Einstein");
    expect(sketchName(by("Alan Turing"))).toBe("Alan Turing");
    expect(sketchName(0)).toBeUndefined();
  });
  it("every file belongs to a profile name", () => {
    const names = new Set(historicalProfiles.map((p) => p.name));
    const stray = readdirSync(dir).filter((f) => f.endsWith(".svg")).filter((f) => ![...names].some((n) => f === n.normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + ".svg"));
    expect(stray).toEqual([]);
    expect(existsSync("docs/PORTRAITS.md")).toBe(true);
  });
  it("only publishes pictures whose source licence allows it", () => {
    const slug = (n: string) => n.normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const licence = new Map<string, string>();
    for (const line of readFileSync("docs/PORTRAITS.md", "utf8").split(/\r?\n/)) {
      const cells = line.split("|").map((c) => c.trim());
      if (line.startsWith("| ") && line.includes("](")) licence.set(slug(cells[1]), cells[3]);
    }
    const unlicensed = readdirSync(dir)
      .filter((f) => f.endsWith(".svg"))
      .filter((f) => !/^(Public domain|CC0|No restrictions|CC BY(-SA)? [0-9.]+|Attribution)/i.test(licence.get(f.replace(".svg", "")) ?? ""));
    expect(unlicensed).toEqual([]);
    // Every attribution-licensed sketch must be credited in the app.
    const credited = new Set(credits.map((c) => slug(c.name)));
    const uncredited = readdirSync(dir)
      .filter((f) => f.endsWith(".svg"))
      .map((f) => f.replace(".svg", ""))
      .filter((k) => !/^(Public domain|CC0|No restrictions)/i.test(licence.get(k) ?? "") && !credited.has(k));
    expect(uncredited).toEqual([]);
  });
});
