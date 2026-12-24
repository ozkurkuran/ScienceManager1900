import { useI18n } from "../../i18n";
import { isInvented, isInventedDevice } from "./future";
import "./future.css";

/** Quiet label on a topic, researcher or instrument after 2026, so that nobody takes the invention for history. */
export function FictionMark({ q, person, device }: { q?: number; person?: number; device?: number }) {
  const { pick } = useI18n();
  if (!isInvented(q, person) && !(device !== undefined && isInventedDevice(device))) return null;
  return (
    <span
      className="fiction-mark"
      title={pick("Bu kayıt oyun için uyduruldu.|This entry was invented for the game.")}
    >
      {pick("Kurgu|Fiction")}
    </span>
  );
}
