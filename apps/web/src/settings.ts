import { useEffect, useState, useSyncExternalStore } from "react";
import { ALL_PAUSES, type PauseOn } from "./game/autosave";
import { isLang, type Lang } from "./i18n";

export const destinations = [
  "/",
  "/research",
  "/labs",
  "/inbox",
  "/staff",
  "/finance",
  "/devices/market",
  "/publications",
  "/literature",
  "/rivals",
  "/goals",
  "/scientists",
  "/campus",
  "/system/settings",
] as const;
export type Destination = (typeof destinations)[number];
export const densities = ["relaxed", "standard", "compact", "dense"] as const;
export type Appearance = {
  density: (typeof densities)[number];
  scale: number;
  tabs: number;
  pins: Destination[];
  labels: boolean;
  slim: boolean;
  collapse: boolean;
  clock: boolean;
  lists: boolean;
  columns: boolean;
  landscape: boolean;
};
export const appearance: Appearance = {
  density: "standard",
  scale: 100,
  tabs: 5,
  pins: [...destinations],
  labels: true,
  slim: false,
  collapse: true,
  clock: true,
  lists: false,
  columns: true,
  landscape: true,
};
function readAppearance(s?: Partial<Appearance>): Appearance {
  const pins = Array.isArray(s?.pins)
    ? s.pins.filter((p) => destinations.includes(p))
    : [];
  return {
    density:
      s?.density && densities.includes(s.density)
        ? s.density
        : appearance.density,
    scale:
      typeof s?.scale === "number" &&
      s.scale >= 85 &&
      s.scale <= 115 &&
      s.scale % 5 === 0
        ? s.scale
        : 100,
    tabs: s?.tabs === 6 || s?.tabs === 7 ? s.tabs : 5,
    pins: [...new Set([...pins, ...destinations])],
    labels: s?.labels !== false,
    slim: s?.slim === true,
    collapse: s?.collapse !== false,
    clock: s?.clock !== false,
    lists: s?.lists === true,
    columns: s?.columns !== false,
    landscape: s?.landscape !== false,
  };
}
export type Preferences = {
  mobile: Appearance;
  currency: "₤" | "₺" | "$" | "€";
  length: "short" | "full";
  notices: "all" | "weekly" | "urgent";
  articles: "off" | "monthly" | "quarterly" | "yearly";
  /** Grafik Era view: show titles of fictional period news that has not happened yet. */
  futureNews: boolean;
  sound: SoundSettings;
};
export type SoundSettings = {
  /** Short effects for weeks, papers and letters. */
  on: boolean;
  /** 0 to 100. */
  volume: number;
  /** Quiet room tone under the effects. */
  room: boolean;
};
export const sounds: SoundSettings = { on: true, volume: 30, room: false };
function readSounds(s?: Partial<SoundSettings>): SoundSettings {
  const volume = s?.volume;
  return {
    on: s?.on !== false,
    volume:
      typeof volume === "number" && volume >= 0 && volume <= 100
        ? Math.round(volume)
        : sounds.volume,
    room: s?.room === true,
  };
}
export const defaults: Preferences = {
  mobile: appearance,
  currency: "₤",
  length: "full",
  notices: "all",
  articles: "quarterly",
  futureNews: false,
  sound: sounds,
};
export type Settings = Preferences & {
  lang: Lang;
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  autoPause: boolean;
  /** Event groups that pause time when auto-pause is on. */
  pauseOn: PauseOn;
  /** Weeks between automatic backups; 0 turns them off. */
  backupEvery: 0 | 4 | 13 | 52;
  guideHidden: boolean;
};

const KEY = "sm1900.settings";
const PATCH = "sm1900:settings";

/** Changes settings from a component that does not receive them as props. */
export const patchSettings = (patch: Partial<Settings>) =>
  void window.dispatchEvent(new CustomEvent(PATCH, { detail: patch }));

function storedLang(): Lang {
  try {
    return isLang(localStorage.lang) ? localStorage.lang : "tr";
  } catch {
    return "tr"; // storage blocked
  }
}
function load(): Settings {
  const fallback: Settings = {
    ...defaults,
    lang: storedLang(),
    largeText: false,
    highContrast: false,
    reduceMotion: false,
    autoPause: true,
    pauseOn: ALL_PAUSES,
    backupEvery: 13,
    guideHidden: false,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}") as unknown;
    if (!saved || typeof saved !== "object") return fallback;
    const s = saved as Partial<Settings>;
    return {
      mobile: readAppearance(s.mobile),
      currency:
        s.currency === "₺" || s.currency === "$" || s.currency === "€"
          ? s.currency
          : defaults.currency,
      length: s.length === "short" ? "short" : defaults.length,
      notices:
        s.notices === "weekly" || s.notices === "urgent"
          ? s.notices
          : defaults.notices,
      articles:
        s.articles === "off" ||
        s.articles === "monthly" ||
        s.articles === "yearly"
          ? s.articles
          : defaults.articles,
      futureNews: s.futureNews === true,
      sound: readSounds(s.sound),
      lang: isLang(s.lang) ? s.lang : fallback.lang,
      largeText: s.largeText === true,
      highContrast: s.highContrast === true,
      reduceMotion: s.reduceMotion === true,
      guideHidden: s.guideHidden === true,
      autoPause: s.autoPause !== false,
      pauseOn: {
        ...ALL_PAUSES,
        ...Object.fromEntries(
          (["breakdown", "decision", "rival", "cash"] as const).map((k) => [
            k,
            s.pauseOn?.[k] !== false,
          ]),
        ),
      },
      backupEvery: ([0, 4, 13, 52] as const).find((n) => n === s.backupEvery) ?? 13,
    };
  } catch {
    return fallback;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
      localStorage.lang = settings.lang;
    } catch {
      /* Full or blocked storage: the settings last until the page closes. */
    }
    const root = document.documentElement;
    root.lang = settings.lang;
    root.classList.toggle("large-text", settings.largeText);
    root.classList.toggle("high-contrast", settings.highContrast);
    root.classList.toggle("reduce-motion", settings.reduceMotion);
  }, [settings]);
  const update = (patch: Partial<Settings>) =>
    setSettings((s) => ({ ...s, ...patch }));
  useEffect(() => {
    const onPatch = (e: Event) =>
      setSettings((s) => ({ ...s, ...(e as CustomEvent<Partial<Settings>>).detail }));
    window.addEventListener(PATCH, onPatch);
    return () => window.removeEventListener(PATCH, onPatch);
  }, []);
  return [settings, update] as const;
}

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

export const MOBILE_QUERY =
  "(max-width: 600px), (max-width: 1024px) and (max-height: 500px) and (orientation: landscape), (max-width: 1024px) and (pointer: coarse)";
