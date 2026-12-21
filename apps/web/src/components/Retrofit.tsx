import {
  capacity,
  ageFactor,
  effectiveYear,
  retrofitPrice,
  retrofitYears,
  throughput,
  yearAt,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { useI18n } from "../i18n";

export function Retrofit({
  d,
  graphic = false,
}: {
  d: number;
  graphic?: boolean;
}) {
  const { view: v, acts, send, isBusy, isReady } = useView();
  const { pick, money, num } = useI18n();
  const z = v.lab.devices[d];
  if (!v.lab.technology || !z) return null;
  const year = yearAt(v.t);
  const years = retrofitYears(z, year);
  const cmd = acts.find((c) => c.type === "retrofit" && c.d === d);
  return (
    <div
      className={graphic ? "gm-muted" : "hint"}
      data-generation={effectiveYear(z)}
    >
      <div>
        {pick("Nesil|Generation")} {effectiveYear(z)} ·{" "}
        {pick("Arıza çarpanı|Fault multiplier")} ×{num(ageFactor(z, year), 2)} ·{" "}
        {pick("Kapasite|Capacity")} {capacity(z)} · {pick("Hız|Speed")} ×
        {num(throughput(z), 2)}
      </div>
      {years >= 10 && (
        <>
          <button
            type="button"
            className={graphic ? "gm-btn" : "btn btn-block"}
            disabled={!cmd || isBusy || v.over || isReady}
            onClick={() => cmd && send(cmd)}
          >
            {pick("Modernize et|Retrofit")} → {effectiveYear(z) + years} ·{" "}
            {money(retrofitPrice(v.lab, z, year))}
          </button>
          <div>
            {pick(
              "Hız artar, ölçüm hatası azalır. Cihaz sağlam ve boş olmalı.|Improves speed and precision. Requires an idle, working device.",
            )}
          </div>
        </>
      )}
    </div>
  );
}
