import type { ReactNode } from "react";
import { useGame } from "../game/client";
import { RescueHome, RescueJournal, RescueOverlay } from "./rescue";
import { PaceHome, PaceJournal, PaceOverlay } from "./pace";
import { StoriesHome, StoriesJournal, StoriesOverlay } from "./stories";
import { ChaptersHome, ChaptersJournal, ChaptersOverlay } from "./chapters";
import { BondsHome, BondsJournal, BondsOverlay } from "./bonds";
import { ReturningHome, ReturningJournal, ReturningOverlay } from "./returning";

export function FeatureHome(): ReactNode {
  return (
    <>
      <RescueHome />
      <ChaptersHome />
      <StoriesHome />
      <BondsHome />
      <PaceHome />
      <ReturningHome />
    </>
  );
}

export function FeatureJournal(): ReactNode {
  return (
    <>
      <RescueJournal />
      <ChaptersJournal />
      <StoriesJournal />
      <BondsJournal />
      <PaceJournal />
      <ReturningJournal />
    </>
  );
}

export function FeatureOverlay(): ReactNode {
  const { view, room } = useGame();
  if (!view || room) return null;
  return (
    <>
      <RescueOverlay />
      <ChaptersOverlay />
      <StoriesOverlay />
      <BondsOverlay />
      <PaceOverlay />
      <ReturningOverlay />
    </>
  );
}
