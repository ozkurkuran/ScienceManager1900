import { member, profileFor } from "../../../../../packages/engine";
import "./staff.css";
import { useView } from "../../game/client";
import { useI18n } from "../../i18n";

/** Two-letter monogram for archive cards of historical scientists. */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((c) => c === c.toUpperCase())
    .slice(0, 2)
    .join("");

export function Medallion({ name, large, small }: { name: string; large?: boolean; small?: boolean }) {
  return (
    <span
      className={"g-medallion" + (large ? " g-medallion-large" : "") + (small ? " g-medallion-small" : "")}
      aria-hidden
    >
      {initialsOf(name)}
    </span>
  );
}

/**
 * Historical scientists never get a pixel portrait in the graphic interface:
 * a sepia archive card with their initials stands in its place.
 */
export function ArchiveFace({ name, compact }: { name: string; compact?: boolean }) {
  const { pick } = useI18n();
  return (
    <span className={"g-archive-face" + (compact ? " g-archive-face-compact" : "")} data-name={name}>
      <Medallion name={name} large={!compact} />
      {!compact && <small>{pick("Arşiv kartı|Archive card")}</small>}
    </span>
  );
}

/** Small monogram beside a staff name; renders nothing for fictional staff. */
export function SlotArchive({ slot }: { slot: number }) {
  const { view: v } = useView();
  const person = profileFor(v.lab.institute ? member(v.lab.institute, slot).id : slot);
  return person ? <Medallion name={person.name} small /> : null;
}
