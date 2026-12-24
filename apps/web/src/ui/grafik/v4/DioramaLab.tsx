import type { Lab } from "../../../../../../packages/contracts";
import { campusStages, emission, grid as gridOf, MAX_INSTITUTE_LEVEL } from "../../../../../../packages/engine";
import { useI18n } from "../../../i18n";
import { useMedia, MOBILE_QUERY } from "../../../settings";
import type { State } from "../art";
import { v4DeviceThumb, v4EraForYear, v4LabScene, v4StaffBust } from "./assets";
import { LiveDiorama } from "./LiveDiorama";
import { roomLook } from "../../../components/roomLook";
import { useRoom } from "../../../features/chapters/room";

/**
 * Grafik v4 3D diorama laboratory scene.
 * Pre-rendered era-matched isometric room with interactive HTML pins and bottom selection tray.
 * Preserves full game parity with Metin mode (device selection, staff selection, broken state).
 */
export function DioramaLab({
  lab,
  year,
  states,
  selectedDevice,
  selectedPerson,
  deviceLabel,
  personLabel,
  onSelectDevice,
  onSelectPerson,
  labTitle,
}: {
  lab: Lab;
  year: number;
  states: State[];
  selectedDevice: number | null;
  selectedPerson: number | null;
  deviceLabel: (d: number) => string;
  personLabel: (i: number) => string;
  onSelectDevice: (d: number) => void;
  onSelectPerson: (i: number) => void;
  labTitle: string;
}) {
  const { t, pick } = useI18n();
  const isMobile = useMedia(MOBILE_QUERY);
  const room = useRoom(year);
  const era = v4EraForYear(room.year);
  const look = roomLook(room.year).year;
  const size = gridOf(lab);
  const stage = campusStages[Math.max(0, Math.min(MAX_INSTITUTE_LEVEL, lab.institute.level))];
  const sceneSrc = v4LabScene(room.year, isMobile);
  const sources = new Set(
    lab.devices.flatMap((z) => {
      const kind = emission(z.model);
      return kind && !z.broken ? [kind] : [];
    }),
  );

  // names.device already starts with the slot number ("1. Prizma tezgâhı"); show that number once.
  const deviceName = (i: number) => deviceLabel(i).replace(/^\d+\.\s*/, "");

  const MAX_DEVICE_PINS = 6;
  const MAX_PERSON_PINS = 4;

  return (
    <div className="v4-lab-stage" data-look={look}>
      <LiveDiorama
        set={era >= 2030 ? "future" : "lab"}
        era={era}
        room={look}
        trophies={room.trophies.join()}
        fallbackSrc={sceneSrc}
        alt={pick(
          `${labTitle}: ${era >= 2030 ? era : look} dönemi 3D laboratuvar sahnesi, ${lab.devices.length} cihaz, ${lab.staff.length} kişi|${labTitle}: ${era >= 2030 ? era : look} era 3D laboratory scene, ${lab.devices.length} instruments, ${lab.staff.length} staff`,
        )}
      />

      <div className="v4-lab-hud">
        <span className="v4-lab-badge">
          <strong>{labTitle}</strong> · {pick(stage.name)} · {year} · {size}×{size}
        </span>
        <span className="v4-lab-badge">
          {pick(
            `${lab.devices.length} cihaz · ${lab.staff.length} kişi|${lab.devices.length} instruments · ${lab.staff.length} staff`,
          )}
        </span>
      </div>

      {sources.size > 0 && (
        <div className="legend-keys v4-lab-legend" aria-label={t("lab.zoneKey")}>
          {t("lab.zoneKey")} · {[...sources].map((kind) => t(`effect.${kind}`)).join(", ")}
        </div>
      )}

      <div className="v4-lab-pins" aria-label={pick("Sahne seçimleri|Scene selections")}>
        {lab.devices.slice(0, MAX_DEVICE_PINS).map((d, i) => {
          const state = states[i] ?? (d.broken ? "ariza" : "bosta");
          const active = selectedDevice === i;
          return (
            <button
              key={"d-" + i}
              type="button"
              className={`v4-pin v4-pin-pos-${i}`}
              data-kind="device"
              data-state={d.broken ? "ariza" : state}
              aria-pressed={active}
              onClick={() => onSelectDevice(i)}
              aria-label={`${i + 1}: ${deviceName(i)}${d.broken ? " · " + pick("arızalı|broken") : ""}`}
            >
              <span>{i + 1}</span>
              <span>{d.broken ? pick("Arıza|Fault") : deviceName(i).split(" ")[0]}</span>
            </button>
          );
        })}

        {lab.staff.slice(0, MAX_PERSON_PINS).map((_, i) => {
          const active = selectedPerson === i;
          return (
            <button
              key={"p-" + i}
              type="button"
              className={`v4-pin v4-person-pos-${i}`}
              data-kind="person"
              aria-pressed={active}
              onClick={() => onSelectPerson(i)}
              aria-label={personLabel(i)}
            >
              {personLabel(i)}
            </button>
          );
        })}
      </div>

      <div className="v4-lab-tray" role="group" aria-label={pick("Cihazlar ve ekip|Instruments and team")}>
        {lab.devices.map((d, i) => (
          <button
            key={"td-" + i}
            type="button"
            className="v4-lab-chip"
            data-state={d.broken ? "ariza" : "ok"}
            aria-pressed={selectedDevice === i}
            onClick={() => onSelectDevice(i)}
          >
            <img src={v4DeviceThumb(d.model)} alt="" aria-hidden />
            <span>
              {i + 1}. {deviceName(i)}
            </span>
          </button>
        ))}
        {lab.staff.map((_, i) => (
          <button
            key={"tp-" + i}
            type="button"
            className="v4-lab-chip"
            aria-pressed={selectedPerson === i}
            onClick={() => onSelectPerson(i)}
          >
            <img src={v4StaffBust(i)} alt="" aria-hidden />
            <span>{personLabel(i)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
