import { useI18n } from "../../i18n";
import { isInvented } from "./future";
import "./future.css";

/** Quiet label on a topic or researcher after 2026, so that nobody takes the invention for history. */
export function FictionMark({ q, person }: { q?: number; person?: number }) {
  const { pick } = useI18n();
  if (!isInvented(q, person)) return null;
  return (
    <span
      className="fiction-mark"
      title={pick("Bu kayıt oyun için uyduruldu.|This entry was invented for the game.")}
    >
      {pick("Kurgu|Fiction")}
    </span>
  );
}
