import { researchFacility } from "../../../../packages/content/routes";
import { useState } from "react";
import { b, pilot } from "../../../../packages/content";
import { requirement,burn, projectLead } from "../../../../packages/engine";
import type { Command } from "../../../../packages/contracts";
import { useView } from "../game/client";
import { navigate } from "../router";
import { startableTopic } from "../game/nextTopics";
import {
  entryCost,
  findOpen,
  firstOpenQuestion,
  questionsOf,
  researchIssues,
  runway,
  setupCost,
  suitableDevices,
} from "../game/selectors";

type GameView = ReturnType<typeof useView>["view"];

/** The first method that can start the topic now; direct measurement otherwise. */
export function startMethod(acts: Command[], q: number) {
  const open = acts.find((c) => c.type === "open" && c.q === q);
  return open?.type === "open" ? (open.m ?? 0) : 0;
}

/** Everything the "new research" screen shows for one question/method/device. */
export function researchPlan(v: GameView, acts: Command[], q: number, m: number, d: number | null) {
  const mode = questionsOf(v)[q].mode;
  const methods = [...(mode === 2 || (v.science && researchFacility(q)) ? [0] : [0, 1]), ...(v.protocols ? [2, 3] : [])];
  const devices = suitableDevices(v, q, m);
  const device =
    d !== null && devices.includes(d)
      ? d
      : (devices.find((x) => !!findOpen(acts, q, m, x)) ?? devices[0] ?? null);
  const command = device !== null ? findOpen(acts, q, m, device) : undefined;
  const weekly = burn(v.lab);
  const setup = setupCost(v, q);
  return {
    mode,
    shared: v.lab.technology ? requirement(v.lab,q)?.access==="shared":!!researchFacility(q)?.fee,
    methods,
    devices,
    device,
    command,
    lead: projectLead(v.lab, q),
    issues: researchIssues(v, q, m, device),
    setup,
    entry: entryCost(v, q),
    weekly: b.run,
    before: runway(v.lab.cash, weekly),
    after: runway(v.lab.cash - setup, weekly + b.run),
    started: v.lab.projects.some((p) => p.q === q),
  };
}
export type ResearchPlan = ReturnType<typeof researchPlan>;

/**
 * Shared state of the "new research" screen. Both interfaces read it, so the
 * Metin/Grafik toggle keeps the chosen question, method and device.
 */
export function useNewResearch(initial?: number) {
  const g = useView();
  const { view: v, acts } = g;
  // Without a chosen topic, open one the lab can start now: the first listed topic
  // may need an instrument the institute does not have yet.
  const startQ =
    initial !== undefined && v.available.includes(initial)
      ? initial
      : (startableTopic(v, acts) ?? firstOpenQuestion(v));
  const [q, setQ] = useState(startQ);
  const [field, setField] = useState("");
  const [m, setM] = useState(v.lab.drafts?.[startQ]?.m ?? startMethod(acts, startQ));
  const [d, setD] = useState<number | null>(v.lab.drafts?.[startQ]?.d ?? null);
  const selectTopic = (next: number) => {
    setQ(next);
    setM(v.lab.drafts?.[next]?.m ?? startMethod(acts, next));
    setD(v.lab.drafts?.[next]?.d ?? null);
  };
  const chooseField = (value: string) => {
    setField(value);
    if (!value) return;
    const choices = v.available.filter((i) => pilot[i].key.slice(0, 3) === value);
    selectTopic(choices.find((i) => !v.lab.projects.some((p) => p.q === i)) ?? choices[0]);
  };
  const plan = q === undefined ? null : researchPlan(v, acts, q, m, d);
  const blocked = g.isBusy || v.over || g.isReady;
  return {
    q,
    m,
    field,
    plan,
    blocked,
    selectTopic,
    chooseField,
    setMethod: (i: number) => {
      setM(i);
      setD(null);
    },
    setDevice: setD,
    start: () => {
      if (q === undefined || !plan?.command) return;
      g.send(plan.command);
      navigate("/research/" + q);
    },
    saveDraft: () => {
      if (q === undefined || !plan) return;
      g.send({ type: "draft", q, m, d: plan.device ?? -1 });
      navigate("/research/proposals");
    },
  };
}
export type NewResearchModel = ReturnType<typeof useNewResearch>;
