import { useEffect, useRef } from "react";
import type { View } from "../../../../../packages/engine";
import { useGame } from "../../game/client";
import { useI18n } from "../../i18n";
import { configureSound, listenForGesture, playCue } from "./sound";
import { cuesBetween } from "./soundRules";

/** Gap between the two sounds one step may play. */
const NEXT_CUE_MS = 420;

/** The one place that turns changes of the career into sound. */
export function useSounds() {
  const { view, sessionRevision } = useGame();
  const { sound } = useI18n().preferences;
  const heard = useRef<{ view: View; session: number }>(undefined);
  useEffect(() => configureSound(sound), [sound]);
  useEffect(listenForGesture, []);
  useEffect(() => {
    if (!view) return;
    const before = heard.current;
    heard.current = { view, session: sessionRevision };
    // Loading, undoing or starting a career is not something that happened in it.
    if (!before || before.session !== sessionRevision) return;
    const [first, second] = cuesBetween(before.view, view);
    if (first) playCue(first);
    if (!second) return;
    const timer = setTimeout(() => playCue(second), NEXT_CUE_MS);
    return () => clearTimeout(timer);
  }, [view, sessionRevision]);
}
