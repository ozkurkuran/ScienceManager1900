/** Colour band of a cash runway in weeks: red at 2 or less, amber at 3–6, green at 7 or more. */
export function runwayTone(weeks: number | null): "danger" | "warn" | "ok" {
  // No weekly burn means the cash never runs out.
  if (weeks === null) return "ok";
  if (weeks <= 2) return "danger";
  if (weeks <= 6) return "warn";
  return "ok";
}
