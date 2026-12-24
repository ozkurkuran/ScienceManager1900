import { setStaged } from "./stages";
import { useEffect, useState } from "react";
import { starts, type Start } from "../../../../packages/contracts";
import { cleanName } from "../../../../packages/engine";
import { fields, names as fieldNames } from "../../../../packages/content";
import { useI18n } from "../i18n";
import { navigate } from "../router";
import { useGame } from "./client";
import { NAME_MAX, suggestedCareerNames } from "./careerNames";
import type { Challenge } from "../features/returning/challenge";
import { useKeepsake } from "../features/returning/legacyStore";

export const MAX_SEED = 80;
export { NAME_MAX } from "./careerNames";

/** Everything the player has entered in the new-career wizard. */
type Draft = {
  field: number | null;
  labName: string;
  founder: string;
  nameRolls: readonly [number, number];
  step: number;
  science: boolean;
  seed: string;
  difficulty: 0 | 1 | 2;
  scenario: Start;
  guided: boolean;
  /** Take the stored keepsake of an earlier career along. */
  carry: boolean;
};

const fresh = (): Draft => ({
  // A career starts with exactly one field and no field is preselected.
  field: null,
  labName: "",
  founder: "",
  nameRolls: [Math.random(), Math.random()],
  step: 0,
  science: true,
  seed: "1900",
  difficulty: 1,
  scenario: "standard",
  guided: true,
  carry: true,
});

const STORAGE_KEY = "sm1900.newCareerDraft";
const LAST_STEP = 2;

const isRoll = (v: unknown): v is number => typeof v === "number" && v >= 0 && v < 1;

/** Reads a stored draft back; anything malformed falls back to a fresh draft. */
function readDraft(raw: string | null): Draft | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<Draft>;
    const base = fresh();
    const text = (s: unknown, max: number) => (typeof s === "string" && s.length <= max ? s : null);
    const rolls = Array.isArray(v.nameRolls) && v.nameRolls.length === 2 && v.nameRolls.every(isRoll);
    return {
      field: Number.isInteger(v.field) && v.field! >= 0 && v.field! < fields.length ? v.field! : null,
      labName: text(v.labName, NAME_MAX) ?? "",
      founder: text(v.founder, NAME_MAX) ?? "",
      nameRolls: rolls ? [v.nameRolls![0], v.nameRolls![1]] : base.nameRolls,
      step: Number.isInteger(v.step) && v.step! >= 0 && v.step! <= LAST_STEP ? v.step! : 0,
      science: typeof v.science === "boolean" ? v.science : base.science,
      seed: text(v.seed, MAX_SEED) ?? base.seed,
      difficulty: v.difficulty === 0 || v.difficulty === 2 ? v.difficulty : 1,
      scenario: starts.includes(v.scenario as Start) ? (v.scenario as Start) : base.scenario,
      guided: typeof v.guided === "boolean" ? v.guided : base.guided,
      carry: typeof v.carry === "boolean" ? v.carry : base.carry,
    };
  } catch {
    return null;
  }
}

/**
 * The draft outlives the component so that switching Metin/Grafik (which
 * remounts the wizard in another shell) keeps the entered values. It is also
 * kept in sessionStorage, because the page reloads once when a new release
 * takes over; without it the wizard jumped back to its first step. It is
 * dropped as soon as the player leaves the /new route.
 */
let saved: Draft | null = null;

const storage = () => {
  try {
    return sessionStorage;
  } catch {
    return null; // storage blocked: the draft lives in memory only
  }
};
const load = (): Draft => saved ?? readDraft(storage()?.getItem(STORAGE_KEY) ?? null) ?? fresh();
const keep = (draft: Draft): Draft => {
  saved = draft;
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    /* quota or private mode: the in-memory copy still works */
  }
  return draft;
};
const drop = () => {
  saved = null;
  storage()?.removeItem(STORAGE_KEY);
};

export const freshSeed = () => crypto.randomUUID().slice(0, 8);
const randomScenario = () => starts[Math.floor(Math.random() * starts.length)];

/** Shared state, validation and start logic of the new-career wizard (Metin and Grafik). */
export function useNewCareer(onStart: (guided: boolean) => void) {
  const g = useGame();
  const { lang, pick } = useI18n();
  const [d, setDraft] = useState<Draft>(() => keep(load()));
  useEffect(
    () => () => {
      if (!/^#\/new\/?(\?.*)?$/.test(location.hash)) drop();
    },
    [],
  );
  const set =
    <K extends keyof Draft>(key: K) =>
    (value: Draft[K]) =>
      setDraft((prev) => keep({ ...prev, [key]: value }));
  const departments = d.field === null ? [] : [d.field];
  const selected = d.field === null ? "" : pick(fieldNames[fields[d.field]]);
  const suggestedNames = suggestedCareerNames(lang, d.nameRolls);
  const identity = {
    lab: cleanName(d.labName) ?? suggestedNames.lab,
    founder: cleanName(d.founder) ?? suggestedNames.founder,
  };
  const valid = d.seed.trim().length > 0 && d.seed.length <= MAX_SEED;
  const keepsake = useKeepsake();
  const inheritance = d.science && d.carry && keepsake ? { legacy: keepsake } : {};
  const hasField = !d.science || departments.length > 0;
  const launch = (options: Parameters<typeof g.send>[0], guided = d.guided) => {
    drop();
    g.setSpeed(0);
    onStart(guided);
    if (options.type === "new" && options.seed) setStaged(options.seed, options.identity, guided && !!options.science);
    g.send(options);
    navigate(guided ? "/first-paper" : "/");
  };
  /** The shared start of the week: same for everyone, so no tutorial and no keepsake. */
  const startChallenge = (challenge: Challenge, lab: string) =>
    launch(
      {
        type: "new",
        seed: challenge.seed,
        science: true,
        departments: [challenge.field],
        scenario: challenge.scenario,
        difficulty: challenge.difficulty,
        identity: { ...identity, lab: cleanName(lab) ?? identity.lab },
      },
      false,
    );
  const start = () => {
    if (!valid || !hasField) return;
    launch({
      type: "new",
      scenario: d.science ? d.scenario : undefined,
      seed: d.seed.trim(),
      science: d.science,
      departments: d.science ? departments : undefined,
      ...(d.science && d.difficulty !== 1 ? { difficulty: d.difficulty } : {}),
      identity,
      ...inheritance,
    });
  };
  /** Skips the later steps: suggested names, standard scenario, normal difficulty. */
  const startWithDefaults = () => {
    if (!hasField) return;
    launch({
      type: "new",
      scenario: d.science ? "standard" : undefined,
      seed: valid ? d.seed.trim() : "1900",
      science: d.science,
      departments: d.science ? departments : undefined,
      identity,
      ...inheritance,
    });
  };
  const startRandom = () =>
    launch({
      type: "new",
      science: true,
      seed: freshSeed(),
      identity,
      departments: [Math.floor(Math.random() * fields.length)],
      scenario: randomScenario(),
      ...inheritance,
    });
  const previous =
    !g.isNewPlayer &&
    g.opening &&
    g.view &&
    (!g.view.science || (g.view.campaign && g.opening.departments?.length === 1))
      ? {
          type: "new" as const,
          ...g.opening,
          // An inheritance belongs to one career; the stored keepsake is offered separately.
          legacy: undefined,
          science: !!g.view.science,
          identity: g.view.identity,
          difficulty: g.view.difficulty,
          scenario: g.view.lab.life?.start,
        }
      : null;
  /** Rolls a different suggested laboratory or founder name and fills it in. */
  const suggest = (which: "lab" | "founder") => () => {
    const slot = which === "founder" ? 0 : 1;
    let rolls = d.nameRolls;
    for (let i = 0; i < 8; i++) {
      rolls = slot === 0 ? [Math.random(), d.nameRolls[1]] : [d.nameRolls[0], Math.random()];
      if (suggestedCareerNames(lang, rolls)[which] !== identity[which]) break;
    }
    const name = suggestedCareerNames(lang, rolls)[which];
    setDraft((prev) => keep({ ...prev, nameRolls: rolls, ...(which === "lab" ? { labName: name } : { founder: name }) }));
  };
  const suggestLab = suggest("lab");
  const suggestFounder = suggest("founder");
  return {
    ...d,
    setField: set("field"),
    setLabName: set("labName"),
    setFounder: set("founder"),
    setStep: set("step"),
    setScience: set("science"),
    setSeed: set("seed"),
    setDifficulty: set("difficulty"),
    setScenario: set("scenario"),
    setGuided: set("guided"),
    setCarry: set("carry"),
    keepsake,
    startChallenge,
    suggestLab,
    suggestFounder,
    departments,
    selected,
    suggestedNames,
    identity,
    valid,
    hasField,
    previous,
    isNewPlayer: g.isNewPlayer,
    disabled: g.isBusy || !!g.room || g.isBlocked,
    launch,
    start,
    startWithDefaults,
    startRandom,
  };
}
export type NewCareerState = ReturnType<typeof useNewCareer>;
