import type { CSSProperties } from "react";
import { b, fields } from "../../../../../../packages/content";
import { deviceName, foundingModels } from "../../../../../../packages/content/instruments";
import { useI18n } from "../../../i18n";
import { v4DeviceThumb, v4EmptyLabScene, v4FacadeScene } from "../v4/assets";

const YEAR = 1900;

/** Game strings still carry circumflex letters; Grafik shows them without. */
export const plain = (s: string) =>
  s.normalize("NFD").replace(/([aiuoAIUO])\u0302/g, "$1").normalize("NFC");

/** First instruments of a career: the field's own, or the standard kit. */
export const firstModels = (field: number | null) =>
  field === null ? b.start : foundingModels(fields[field], b.start);

/** Instruments shown in the room: none until a science career picks a field. */
export const roomModels = (science: boolean, field: number | null) =>
  science ? (field === null ? [] : firstModels(field)) : firstModels(null);

export function useDeviceNames() {
  const { pick } = useI18n();
  return (models: number[]) => models.map((m) => plain(pick(deviceName(m)))).join(" + ");
}

/** Step 1: the rented room 3D diorama scene with chosen field's instrument thumbnails. */
export function RoomScene({ models, glow }: { models: number[]; glow: boolean }) {
  const { pick } = useI18n();
  const names = useDeviceNames();
  return (
    <div
      className="gc-room v4-nk-scene"
      role="img"
      aria-label={pick("Kiralik oda|Rented room") + (glow ? " · " + names(models) : "")}
    >
      <img src={v4EmptyLabScene()} alt="" />
      {models.length > 0 && (
        <div className="v4-nk-devices">
          {models.map((m, idx) => (
            <span
              key={m + "-" + idx}
              className="v4-dev-tile"
              style={{
                width: 64,
                height: 64,
                boxShadow: glow ? "0 0 0 2px #e2b866, 0 8px 20px rgba(0,0,0,.4)" : undefined,
              }}
            >
              <img src={v4DeviceThumb(m)} alt="" style={{ objectFit: "contain" }} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** A first instrument 3D render, for the field cards. */
export function DeviceSprite({ models }: { models: number[] }) {
  return (
    <span className="gc-sprite v4-dev-tile v4-nk-sprite">
      <img src={v4DeviceThumb(models[0] ?? 0)} alt="" />
    </span>
  );
}

/** Step 2: the institute's 3D facade with the brass door plate. */
export function FacadeScene({ lab, founder }: { lab: string; founder: string }) {
  const { pick, lang } = useI18n();
  return (
    <div className="gc-facade v4-nk-facade">
      <img
        src={v4FacadeScene(true)}
        alt={pick("Enstitu dis cephesi|Institute exterior facade")}
      />
      <BrassPlate
        lab={lab}
        founder={founder}
        lang={lang}
        className="v4-nk-plate-pos"
        label={pick("Kapi levhasi|Door plate")}
      />
    </div>
  );
}

export function BrassPlate({
  lab,
  founder,
  lang,
  style: position,
  className,
  label,
}: {
  lab: string;
  founder: string;
  lang: string;
  style?: CSSProperties;
  className?: string;
  label: string;
}) {
  const { pick } = useI18n();
  return (
    <figure
      className={"gc-plate" + (className ? " " + className : "")}
      style={position}
      aria-label={label}
      lang={lang}
    >
      <strong>{lab}</strong>
      <small>
        {pick("kurulus|founded")} {YEAR} · {pick("kurucu|founder")} {founder}
      </small>
    </figure>
  );
}
