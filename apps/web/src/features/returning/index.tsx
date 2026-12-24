import type { ReactNode } from "react";
import { LegacyFrame } from "./Farewell";
import { RecapDialog } from "./RecapDialog";
import { useSounds } from "./useSounds";
import { WeeklyHome, WeeklyResult } from "./Weekly";

export { playCue } from "./sound";
export { addRecapLine } from "./recap";

/** Card on the home screen, in both interfaces; null while there is nothing to show. */
export function ReturningHome(): ReactNode {
  return <WeeklyHome />;
}

/** Section of the institute journal dialog. */
export function ReturningJournal(): ReactNode {
  return <LegacyFrame />;
}

/** Mounted once beside the career dialogs: own dialogs, finales, sounds. */
export function ReturningOverlay(): ReactNode {
  useSounds();
  return (
    <>
      <RecapDialog />
      <WeeklyResult />
    </>
  );
}
