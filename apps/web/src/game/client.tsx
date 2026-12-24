import type {Goal,Halt} from "./advance";
import type {Start} from "../../../../packages/contracts";
import { claimCareer } from "./careerLock";
import { resetSeen } from "./read";
import { weeklyProgress, type WeeklyProgress } from "./weeklyProgress";
import { ALL_PAUSES, shouldPause, type PauseOn, type StopReason } from "./autosave";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { legalActions, type Legacy, type View } from "../../../../packages/engine";
import type { Command, Identity, Slot } from "../../../../packages/contracts";

export type ClientCommand = Command & {
  scenario?:Start;
  historical?:boolean;
  goal?:Goal;
  backup?: number;
  difficulty?: 0 | 1 | 2;
  file?: string;
  seed?: string;
  science?: boolean;
  departments?: number[];
  identity?: Identity;
  legacy?: Legacy;
  name?: string;
  replace?: boolean;
};

export type SystemStatus =
  | "loading"
  | "ready"
  | "simulating"
  | "saved"
  | "error"
  | "incompatible"
  | "offline";

type Opening={historical?:boolean;seed:string;departments?:number[];legacy?:Legacy};
type Reply = {
  /** Share of a long career replayed so far; comes before the actual reply. */
  loading?: number;
  opening?:Opening;
  halt?:Halt;
  slots?: (Slot | null)[];
  backup?: Slot | null;
  reasons?: StopReason[];
  reset?: string;
  /** Commands skipped while loading a save under newer rules. */
  adapted?: number;
  view?: View;
  stop?: boolean;
  error?: boolean;
  blocked?: boolean;
  unsaved?: boolean;
  file?: string;
  revision?: number;
  ready?: boolean;
};

export type Game = {
  opening?:Opening;
  halt?:Halt;
  sessionRevision:number;
  slots: (Slot | null)[];
  /** Latest automatic backup (Settings › Saves), if any. */
  backup: Slot | null;
  /** Browser storage is nearly full; saves may fail. */
  lowStorage: boolean;
  /** Old commands skipped when the loaded save was adapted to newer rules (0 = none). */
  adapted: number;
  clearAdapted: () => void;
  view?: View;
  /** Share of a long career replayed so far, 0 to 1. */
  loading?: number;
  /** The career is open in another tab, which is the one that saves. */
  isElsewhere: boolean;
  weekReport?: WeeklyProgress;
  acts: Command[];
  room: string | null;
  isBusy: boolean;
  hasError: boolean;
  isBlocked: boolean;
  isReady: boolean;
  /** Opened the game with no saved career: they start at the new-career wizard. */
  isNewPlayer: boolean;
  status: SystemStatus;
  speed: number;
  setSpeed: (n: number) => void;
  send: (c: ClientCommand) => void;
  /** Ends the current week and pauses (manual step). */
  endWeek: () => void;
  nextEvent: () => void;
  clearError: () => void;
};

const room: string | null = import.meta.env.DEV
  ? new URLSearchParams(location.search).get("room")
  : null;

const worker: Worker | null = room
  ? null
  : new Worker(new URL("../../worker.ts", import.meta.url), { type: "module" });

/** "/play" is the public way in (see main.tsx); old "/#/..." links keep working as before. */
const onPlayPath = /^\/play\/?$/.test(location.pathname);

const SPEED_INTERVAL_MS = 1500;
const LOW_STORAGE_BYTES = 10 * 1024 * 1024;
const STORAGE_CHECK_MS = 5 * 60 * 1000;

const GameContext = createContext<Game | null>(null);

function download(file: string) {
  const a = document.createElement("a");
  a.download = "ScienceManager1900.save.json";
  a.href = URL.createObjectURL(new Blob([file], { type: "application/json" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function GameProvider({
  autoPause,
  pauseOn = ALL_PAUSES,
  backupEvery = 13,
  onBlocked,
  children,
}: {
  autoPause: boolean;
  pauseOn?: PauseOn;
  backupEvery?: number;
  onBlocked: () => void;
  children: ReactNode;
}) {
  const [slots, setSlots] = useState<(Slot | null)[]>(Array(10).fill(null));
  const [backup, setBackup] = useState<Slot | null>(null);
  const [lowStorage, setLowStorage] = useState(false);
  const [adapted, setAdapted] = useState(0);
  const [unsaved, setUnsaved] = useState(false);
  const pauseOnRef = useRef(pauseOn);
  pauseOnRef.current = pauseOn;
  const [sessionRevision,bumpSession]=useState(0);
  const [opening,setOpening]=useState<Opening>();
  const [halt,setHalt]=useState<Halt>();
  const [view, setView] = useState<View>();
  const previousView = useRef<View>(undefined);
  const [weekReport, setWeekReport] = useState<WeeklyProgress>();
  const [speed, setSpeed] = useState(0);
  const [isBusy, setBusy] = useState(true);
  const [hasError, setError] = useState(false);
  const [isBlocked, setBlocked] = useState(false);
  const [loading, setLoading] = useState<number>();
  const [isElsewhere, setElsewhere] = useState(false);
  const [revision, setRevision] = useState(0);
  const [isReady, setReady] = useState(false);
  const [lastSaved, setSaved] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const autoPauseRef = useRef(autoPause);
  autoPauseRef.current = autoPause;
  const blockedRef = useRef(onBlocked);
  blockedRef.current = onBlocked;

  const receive = useCallback((r: Reply) => {
    if (r.loading !== undefined) return setLoading(r.loading);
    setLoading(undefined);
    setBusy(false);
    if (r.slots) setSlots(r.slots);
    if (r.backup !== undefined) setBackup(r.backup);
    if (r.blocked !== undefined) {
      setBlocked(r.blocked);
      if (r.blocked) blockedRef.current();
    }
    if (r.unsaved !== undefined) setUnsaved(r.unsaved);
    setError(!!r.error);
    // Errors always stop; critical events stop unless auto-pause is off (rule 10).
    if (
      r.error ||
      (r.stop &&
        autoPauseRef.current &&
        shouldPause(r.reasons, pauseOnRef.current))
    )
      setSpeed(0);
    if (r.file) return download(r.file);
    if (r.adapted !== undefined) setAdapted(r.adapted);
    else if (r.reset) setAdapted(0);
    if (r.view) {
      setOpening(r.opening);
      setHalt(r.halt);
      if (r.reset) bumpSession(id=>id+1);
      if (r.reset) resetSeen(r.reset === "undo" ? r.view.lab.inbox : undefined);
      const previous = previousView.current;
      if (r.reset) setWeekReport(undefined);
      else if (previous && r.view.t > previous.t)
        setWeekReport(weeklyProgress(previous, r.view));
      previousView.current = r.view;
      setView(r.view);
      setRevision(r.revision ?? 0);
      setReady(!!r.ready);
      setSaved(!r.error && !room);
    }
  }, []);

  const revisionRef = useRef(revision);
  revisionRef.current = revision;
  const send = useCallback(
    async (c: ClientCommand) => {
      setBusy(true);
      setSaved(false);
      if (worker) return worker.postMessage(c);
      try {
        const res = await fetch("/room/" + encodeURIComponent(room || ""), {
          method: "POST",
          body: JSON.stringify({
            nonce: crypto.randomUUID(),
            expectedRevision: revisionRef.current,
            payload: c,
          }),
        });
        receive({ ...(await res.json()), error: !res.ok });
      } catch {
        receive({ error: true });
      }
    },
    [receive],
  );

  useEffect(() => {
    if (!worker) {
      send({ type: "init" });
      return;
    }
    worker.onmessage = ({ data }) => receive(data as Reply);
    const lose = () => {
      worker.terminate(); // It must not write over what the other tab saves.
      setSpeed(0);
      setElsewhere(true);
    };
    // A browser that refuses locks altogether (SecurityError) must still open the game.
    void claimCareer(lose)
      .catch(() => true)
      .then((mine) => (mine ? send({ type: "init" }) : lose()));
  }, [receive, send]);

  // After the first reply: "config" must not reach the worker before "init".
  const isOpen = !!view;
  useEffect(() => {
    if (worker && isOpen) send({ type: "config", backup: backupEvery });
  }, [backupEvery, isOpen, send]);

  // Ask the browser not to clear the saves when it needs room. Only once there is
  // a career to keep: some browsers show a question.
  const hasCareer = isOpen && !unsaved && !room;
  useEffect(() => {
    if (!hasCareer) return;
    void (async () => {
      if (!(await navigator.storage?.persisted?.())) await navigator.storage?.persist?.();
    })().catch(() => {});
  }, [hasCareer]);

  useEffect(() => {
    // Warn before saves start failing: under 10 MB free or over 90 % used.
    const check = () =>
      navigator.storage
        ?.estimate?.()
        .then(({ usage = 0, quota = 0 }) =>
          setLowStorage(
            quota > 0 && (quota - usage < LOW_STORAGE_BYTES || usage / quota > 0.9),
          ),
        )
        .catch(() => setLowStorage(false));
    check();
    const timer = setInterval(check, STORAGE_CHECK_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    if (!speed || isBusy || view?.over) return;
    const timer = setTimeout(
      () => send({ type: "week" }),
      SPEED_INTERVAL_MS / speed,
    );
    return () => clearTimeout(timer);
  }, [speed, isBusy, view, send]);

  const game = useMemo<Game>(() => {
    const status: SystemStatus = isBlocked
      ? "incompatible"
      : !view
        ? hasError
          ? "error"
          : "loading"
        : hasError
          ? "error"
          : isBusy
            ? "simulating"
            : !online && room
              ? "offline"
              : lastSaved
                ? "saved"
                : "ready";
    return {
      opening,halt,sessionRevision,
      slots,
      backup,
      lowStorage,
      adapted,
      clearAdapted: () => setAdapted(0),
      view,
      loading,
      isElsewhere,
      weekReport,
      acts: view ? legalActions(view) : [],
      room,
      isBusy,
      hasError,
      isBlocked,
      isReady,
      isNewPlayer: unsaved && onPlayPath,
      status,
      speed,
      setSpeed,
      send,
      endWeek: () => {
        setSpeed(0);
        send({ type: "week" });
      },
      nextEvent: () => {
        setSpeed(0);
        window.dispatchEvent(new Event("sm1900:advance"));
      },
      clearError: () => setError(false),
    };
  }, [
    opening,halt,sessionRevision,
    slots,
    backup,
    lowStorage,
    adapted,
    view,
    loading,
    isElsewhere,
    weekReport,
    isBusy,
    hasError,
    isBlocked,
    isReady,
    unsaved,
    speed,
    send,
    online,
    lastSaved,
  ]);

  return <GameContext.Provider value={game}>{children}</GameContext.Provider>;
}

export function useGame(): Game {
  const g = useContext(GameContext);
  if (!g) throw Error("useGame outside GameProvider");
  return g;
}

/** Same as useGame, for screens that render only once a view exists. */
export function useView(): Game & { view: View } {
  const g = useGame();
  if (!g.view) throw Error("No view yet");
  return g as Game & { view: View };
}
