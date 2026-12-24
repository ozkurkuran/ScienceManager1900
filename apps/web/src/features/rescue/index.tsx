import { useEffect, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";
import { useView } from "../../game/client";
import { careerKey } from "../../game/stageRules";
import { useTutorial } from "../../router";
import { useQuietMoment } from "../returning/Dialog";
import { BudgetDialog } from "./BudgetDialog";
import { enterCareer, readNote, useNotes, writeNote, type Panel } from "./events";
import { Finale } from "./Finale";
import { GrowthDialog } from "./GrowthDialog";
import { HomeCard } from "./HomeCard";
import { Journal } from "./Journal";
import { RescueDialog } from "./RescueDialog";

/** Weeks after the last payment in which the finale is still shown. */
const FINALE_WEEKS = 4;

/** Card on the home screen, in both interfaces; null while there is nothing to show. */
export function RescueHome(): ReactNode {
  return <HomeCard />;
}

/** Section of the institute journal dialog. */
export function RescueJournal(): ReactNode {
  return <Journal />;
}

/** Mounted once beside the career dialogs: the creditor meeting, the budget desk and the finale. */
export function RescueOverlay(): ReactNode {
  const g = useView();
  const guided = useTutorial();
  const { view: v } = g;
  const s = v.lab.features?.rescue;
  const [panel, setPanel] = useState<Panel | "finale" | null>(null);
  const since = s?.open?.since;
  const last = s?.past?.[s.past.length - 1];
  const saved = last?.saved && v.t - last.to <= FINALE_WEEKS ? last.to : undefined;
  const live = !v.over && v.renewed && !guided;

  const career = g.opening ? careerKey(g.opening.seed, v.identity) : "";
  useLayoutEffect(() => enterCareer(career), [career]);
  useNotes();

  useEffect(() => {
    const show = (next: Panel) => () => {
      g.setSpeed(0);
      setPanel(next);
    };
    const rescue = show("rescue"),
      budget = show("budget"),
      grow = show("grow");
    window.addEventListener("sm1900:rescue", rescue);
    window.addEventListener("sm1900:budget", budget);
    window.addEventListener("sm1900:grow", grow);
    return () => {
      window.removeEventListener("sm1900:rescue", rescue);
      window.removeEventListener("sm1900:budget", budget);
      window.removeEventListener("sm1900:grow", grow);
    };
  }, [g.setSpeed]);

  // Each moment opens by itself once, when no other dialog is open; later it waits on the home card.
  const moment = !live ? null : since !== undefined ? "rescue" : saved !== undefined ? "finale" : null;
  const week = since ?? saved;
  const waiting = moment !== null && !panel && readNote(moment) !== week;
  const quiet = useQuietMoment(waiting);
  useEffect(() => {
    if (waiting) g.setSpeed(0);
  }, [waiting]);
  useEffect(() => {
    if (!quiet || !moment) return;
    writeNote(moment, week!);
    setPanel(moment);
  }, [quiet, moment, week]);

  if (v.over || !panel) return null;
  const close = () => setPanel(null);
  if (panel === "budget") return <BudgetDialog onClose={close} />;
  if (panel === "grow") return <GrowthDialog onClose={close} />;
  if (panel === "finale") return last ? <Finale record={last} onClose={close} /> : null;
  return s?.open ? <RescueDialog onClose={close} /> : null;
}
