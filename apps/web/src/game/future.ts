import type data from "../../../../packages/content/dossiers.json";

export type Scenario = (typeof data.scenarios)[number];
export type Choice = "pilot" | "partner" | "wait";

export function outcome(r: Scenario, c: Choice) {
  const target = 52 + Math.round(r.review / 3);
  if (c === "wait") return { cost: 0, signal: 0, target, success: false };

  // A focused pilot saves preparation when uncertainty is low. It loses
  // evidence when the study depends heavily on outside partners.
  const pilot = c === "pilot";
  const saving = Math.floor((100 - r.risk) / 12);
  const cost = pilot
    ? Math.max(2, Math.ceil(r.budget / 12) - saving)
    : Math.ceil(r.budget / 17);
  const signal = pilot
    ? Math.min(
        100,
        (107 + Math.round((85 - r.links) / 2)) -
          Math.round(r.risk / 3),
      )
    : r.links - 4;
  return { cost, signal, target, success: signal >= target };
}
