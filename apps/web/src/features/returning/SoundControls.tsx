import { Volume2, VolumeX } from "lucide-react";
import { Toggle } from "../../components/ui";
import { useI18n } from "../../i18n";
import { patchSettings, type SoundSettings } from "../../settings";
import { playCue } from "./sound";
import "./returning.css";

/** Quick mute beside the language picker. */
export function SoundButton() {
  const { pick, preferences } = useI18n();
  const { sound } = preferences;
  const playing = sound.volume > 0 && (sound.on || sound.room);
  const label = playing ? pick("Sesi kapat|Mute") : pick("Sesi aç|Turn sound on");
  const toggle = () =>
    patchSettings({
      sound: playing
        ? { ...sound, on: false, room: false }
        : { ...sound, on: true, volume: sound.volume || 30 },
    });
  return (
    <button type="button" className="sound-btn" data-sound={playing} title={label} aria-label={label} onClick={toggle}>
      {playing ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}
    </button>
  );
}

/** Sound section of the settings screen. */
export function SoundOptions({ value, change }: { value: SoundSettings; change: (value: SoundSettings) => void }) {
  const { pick, num } = useI18n();
  const silent = !value.on && !value.room;
  return (
    <fieldset className="field">
      <legend>{pick("Ses|Sound")}</legend>
      <Toggle
        label={pick("Oyun sesleri|Game sounds")}
        hint={pick(
          "Hafta tıkırtısı, makale, mektup ve ödül için kısa sesler. Sekme arkadayken çalmaz.|Short sounds for weeks, papers, letters and prizes. Silent while the tab is in the background.",
        )}
        checked={value.on}
        onChange={(on) => change({ ...value, on })}
      />
      <Toggle
        label={pick("Oda sesi|Room tone")}
        hint={pick("Arkada çok hafif bir laboratuvar uğultusu.|A very soft laboratory hum in the background.")}
        checked={value.room}
        onChange={(room) => change({ ...value, room })}
      />
      <label className="field">
        {pick("Ses düzeyi|Volume")} · {num(value.volume)}
        <input
          type="range"
          className="ret-volume"
          min={0}
          max={100}
          step={5}
          value={value.volume}
          disabled={silent}
          onChange={(e) => change({ ...value, volume: Number(e.target.value) })}
          onPointerUp={() => playCue("letter")}
          onKeyUp={() => playCue("letter")}
        />
      </label>
    </fieldset>
  );
}
