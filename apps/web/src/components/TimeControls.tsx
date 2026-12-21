import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronsRight, FastForward, Pause } from "lucide-react";
import { useView } from "../game/client";
import { advanceTarget, nextStep } from "../game/nextStep";
import { useI18n } from "../i18n";
import { useRoute } from "../router";

const SPEEDS: readonly number[] = [1, 4, 16];

/** Main time button: runs to the nearest research milestone and stops for anything important. */
export function ContinueButton({ className }: { className: string }) {
  const g = useView();
  const { pick } = useI18n();
  const step = nextStep(g.view, g.acts);
  return (
    <button
      type="button"
      className={className}
      data-next-step={step?.kind === "advance" ? step.goal : undefined}
      data-continue
      title={pick(
        "Zaman ilerler; bir sonuç, karar veya önemli olayda, en geç 52 hafta sonra durur.|Time runs until a result, a decision or an important event, 52 weeks at most.",
      )}
      disabled={g.isBusy || g.view.over}
      onClick={() => {
        g.setSpeed(0);
        g.send({ type: "skip", ...advanceTarget(g.view) });
      }}
    >
      <FastForward size={16} aria-hidden />
      <span>{pick("Devam et|Continue")}</span>
    </button>
  );
}

/** Shown on the bar only while time runs by itself. */
export function PauseButton({ className }: { className: string }) {
  const g = useView();
  const { t } = useI18n();
  if (!g.speed) return null;
  return (
    <button
      type="button"
      className={className}
      title={t("top.pause")}
      aria-label={t("top.pause")}
      aria-keyshortcuts="Space"
      onClick={(e) => {
        // This button leaves the bar; keep keyboard focus on the time controls.
        e.currentTarget.parentElement?.querySelector<HTMLElement>("[data-continue]")?.focus();
        g.setSpeed(0);
      }}
    >
      <Pause size={16} aria-hidden />
    </button>
  );
}

/** Speeds and the smart-advance dialog, one click away from the bar. */
export function TimeMenu({ className, speeds = SPEEDS }: { className: string; speeds?: readonly number[] }) {
  const g = useView();
  const { t, pick } = useI18n();
  const route = useRoute();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const label = pick("Zaman seçenekleri|Time options");
  return (
    <div
      className="time-menu"
      ref={root}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }}
    >
      <button
        type="button"
        className={className}
        title={label}
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {g.speed > 0 && <span className="mono">×{g.speed}</span>}
        <ChevronDown size={16} aria-hidden />
      </button>
      {open && (
        <div className="time-menu-panel" role="group" aria-label={label}>
          {speeds.length > 0 && (
            <>
              <p>{pick("Zaman kendiliğinden aksın|Let time run by itself")}</p>
              <div className="time-menu-speeds">
                {speeds.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="mono"
                    aria-pressed={g.speed === n}
                    aria-label={t("top.speed", { n })}
                    disabled={g.view.over}
                    onClick={() => g.setSpeed(g.speed === n ? 0 : n)}
                  >
                    ×{n}
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            type="button"
            title={t("top.nextEventHint")}
            aria-label={t("top.nextEvent")}
            disabled={g.isBusy || g.view.over}
            onClick={() => {
              // The dialog returns focus here when it closes.
              root.current?.querySelector("button")?.focus();
              setOpen(false);
              g.nextEvent();
            }}
          >
            <ChevronsRight size={17} aria-hidden /> {t("top.nextEvent")}
          </button>
        </div>
      )}
    </div>
  );
}
