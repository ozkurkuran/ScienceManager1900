import { useView } from "../../game/client";
import { runwayTone } from "../../game/runwayTone";
import { spriteStates } from "../../game/selectors";
import { useI18n } from "../../i18n";
import { useInterface } from "../../components/Interface";
import { Instrument } from "../../ui/grafik/Collection";
import { v4DeviceThumb } from "../../ui/grafik/v4/assets";
import { illustrations } from "./art";
import { useMarket, type Offer } from "./model";

const ART = 48;

/**
 * Device sprite at a whole-number scale (48 px art × `scale`). The well may be
 * smaller than the sprite; it then crops the empty margin instead of resizing.
 */
export function Sprite({
  model,
  slot,
  scale,
  label,
  className = "",
}: {
  model: number;
  slot?: number;
  scale: 1 | 2 | 3;
  label?: string;
  className?: string;
}) {
  const { view } = useView();
  const { mode } = useInterface();
  const art = illustrations[model];
  const size = ART * scale;
  return (
    <span
      className={"gm-well " + className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <span className="gm-sprite" style={{ width: size, height: size }}>
        {mode === "graphic" ? (
          <img
            src={v4DeviceThumb(model)}
            alt=""
            width={size}
            height={size}
            style={{ objectFit: "contain" }}
          />
        ) : art ? (
          <img src={art} alt="" width={size} height={size} />
        ) : (
          <Instrument
            model={model}
            state={slot === undefined ? undefined : spriteStates(view)[slot]}
            maxScale={scale}
            inline
          />
        )}
      </span>
    </span>
  );
}

export function weeksLabel(
  t: ReturnType<typeof useI18n>["t"],
  weeks: number | null,
) {
  return weeks === null ? "∞" : t("common.weeksShort", { n: weeks });
}

/** `13 → 1 hf`, coloured by the runway left after paying `offer`. */
export function RunwayChange({
  offer,
  prefix,
}: {
  offer: Offer;
  prefix?: boolean;
}) {
  const { lab, cashWeeks, after, t } = useMarket();
  const { pick } = useI18n();
  if (lab.cash < offer.price)
    return (
      <span className="gm-runway gm-short">
        {pick("Kasa yetmez|Not enough cash")}
      </span>
    );
  const next = after(offer);
  const text = (cashWeeks ?? "∞") + " → " + weeksLabel(t, next);
  return (
    <span
      className={"gm-runway mono gm-" + runwayTone(next)}
      aria-label={pick("Nakit ömrü|Cash runway") + " " + text}
    >
      {prefix && pick("nakit ömrü|runway") + " "}
      {text}
    </span>
  );
}
