import { likelihood } from "../game/selectors";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useI18n } from "../i18n";
import { useRoute } from "../router";

type Mode = "text" | "graphic";
const key = "sm1900.interface";
function read(): Mode | null {
  try {
    const value = localStorage.getItem(key);
    if (value === "text" || value === "graphic") return value;
  } catch {}
  return null;
}
const Interface = createContext<{
  mode: Mode;
  choose: (mode: Mode) => void;
  ask: boolean;
  pin: number | null;
  selectPin: (n: number | null) => void;
} | null>(null);
export function useInterface() {
  return useContext(Interface)!;
}
export function InterfaceProvider({ children }: { children: ReactNode }) {
  const [value, set] = useState(read);
  const route = useRoute();
  const [pin, selectPin] = useState<number | null>(null);
  useEffect(() => selectPin(null), [route]);
  const mode = value ?? "text";
  function choose(next: Mode) {
    set(next);
    try {
      localStorage.setItem(key, next);
    } catch {}
  }
  useEffect(() => {
    function press(e: KeyboardEvent) {
      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        e.code === "KeyG" &&
        !e.repeat
      ) {
        e.preventDefault();
        choose(mode === "graphic" ? "text" : "graphic");
      }
    }
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [mode]);
  return (
    <Interface.Provider
      value={{ mode, choose, pin, selectPin, ask: !value && route !== "/new" }}
    >
      {children}
    </Interface.Provider>
  );
}

export function ModeChoice({ compact = false }: { compact?: boolean }) {
  const { mode, choose } = useInterface();
  const { pick } = useI18n();
  const name = pick("Oyun arayüzü|Game interface");
  return (
    <div
      role="group"
      className={"interface-choice mode-choice" + (compact ? " mini" : "")}
      aria-label={name}
      title={name + " · Alt+G"}
    >
      {(["text", "graphic"] as const).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => choose(m)}
        >
          {m === "text" ? pick("Metin|Text") : pick("Grafik|Graphical")}
        </button>
      ))}
    </div>
  );
}
export function ModePrompt({ settings = false }: { settings?: boolean }) {
  const { pick } = useI18n();
  return (
    <div className="mode-prompt">
      <strong>
        {settings
          ? pick("Oyun arayüzü|Game interface")
          : pick(
              "Hangi arayüzle oynamak istersiniz?|Which interface would you like to use?",
            )}
      </strong>
      <ModeChoice />
      <kbd>Alt+G</kbd>
    </div>
  );
}

/** Keep numeric estimates on the original text screens only. */
export function useRisk() {
  const { mode } = useInterface();
  const { pick, percent } = useI18n();
  return (value: number, digits?: number) => {
    if (mode === "text") return percent(value, digits);
    return pick(
      {
        likely: "yüksek|high",
        uncertain: "orta|medium",
        unlikely: "düşük|low",
      }[likelihood(value)],
    );
  };
}
