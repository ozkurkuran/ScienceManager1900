import { runwayTone } from "../../game/runwayTone";
import { useI18n } from "../../i18n";

/** "nakit ömrü a → b hf", coloured by the runway left after the action. */
export function RunwayChange({
  before,
  after,
  label,
}: {
  before: number | null;
  after: number | null;
  label?: boolean;
}) {
  const { pick } = useI18n();
  const weeks = (n: number | null) => (n === null ? "—" : String(n));
  return (
    <span className="mono g-runway" data-tone={runwayTone(after)}>
      {label && pick("nakit ömrü|cash runway") + " "}
      {weeks(before)} → {weeks(after)} {pick("hf|wk")}
    </span>
  );
}
