import { likelihood } from "../game/selectors";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";
import { useI18n } from "../i18n";
import { useRoute } from "../router";

type Mode = "text" | "graphic";
const key = "sm1900.interface";
function read(): Mode {
  try {
    const value = localStorage.getItem(key);
    if (value === "text" || value === "graphic") return value;
  } catch {}
  return "graphic";
}
const Interface = createContext<{
  mode: Mode;
  choose: (mode: Mode) => void;
  pin: number | null;
  selectPin: (n: number | null) => void;
} | null>(null);
export function useInterface() {
  return useContext(Interface)!;
}
export function InterfaceProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState(read);
  const route = useRoute();
  const [pin, selectPin] = useState<number | null>(null);
  useEffect(() => selectPin(null), [route]);
  function choose(next: Mode) {
    setMode(next);
    try {
      localStorage.setItem(key, next);
    } catch {}
  }
  return (
    <Interface.Provider value={{ mode, choose, pin, selectPin }}>
      {children}
    </Interface.Provider>
  );
}

export function InterfaceSettings() {
  const { mode, choose } = useInterface();
  const { pick } = useI18n();
  const label = useId();
  return (
    <div className="interface-settings">
      <strong id={label}>
        {pick(
          "Oyun arayüzü|Game interface|Spieloberfläche|Interface du jeu|Interfaz del juego|Spelinterface|Interfaccia di gioco",
        )}
      </strong>
      <div role="group" className="interface-choice mode-choice" aria-labelledby={label}>
        {(["graphic", "text"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => choose(m)}>
            {m === "graphic"
              ? pick("Grafik|Graphical|Grafisch|Graphique|Gráfica|Grafisch|Grafica")
              : pick("Metin|Text|Text|Texte|Texto|Tekst|Testo")}
          </button>
        ))}
      </div>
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
