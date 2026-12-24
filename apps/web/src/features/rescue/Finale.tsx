import { RESCUE, RESCUE_LEAN, type RescueRecord } from "../../../../../packages/engine";
import { format, useI18n } from "../../i18n";
import { PATHS } from "./HomeCard";
import { Line, Modal } from "./Modal";

/** The agreement ran its course and the laboratory is still here. */
export function Finale({ record: r, onClose }: { record: RescueRecord; onClose: () => void }) {
  const { pick, money, day } = useI18n();
  const { reputation } = RESCUE.reward;
  return (
    <Modal title={pick("Ayakta kaldın|You made it")} className="rescue-finale" onClose={onClose}>
      {(close) => (
        <>
          <p className="rescue-stamp" aria-hidden>
            {pick("ÖDENDİ|SETTLED")}
          </p>
          <p className="rescue-lead">
            {format(
              pick(
                "{from} günü kasada bir haftalık para yoktu. Bugün son imza da atıldı: laboratuvar yeniden yalnız sana ait.|On {from} there was not a week’s money in the cash box. Today the last paper was signed: the laboratory is yours alone again.",
              ),
              { from: day(r.from) },
            )}
          </p>
          <dl>
            <Line label={pick("Anlaşma|Agreement")}>{pick(PATHS[r.path])}</Line>
            <Line label={pick("Bu dönemde yayımlanan makale|Papers published meanwhile")}>{r.papers}</Line>
            {r.path !== RESCUE_LEAN && <Line label={pick("Geri ödenen|Paid back")}>{money(r.paid)}</Line>}
            <Line label={pick("İtibar|Reputation")} tone="success">+{reputation}</Line>
          </dl>
          <p>
            {pick(
              "Zor günleri birlikte atlatan ekibin morali yükseldi.|The team that came through the hard times together is in good spirits.",
            )}
          </p>
          <button type="button" className="btn btn-primary" onClick={close}>
            {pick("Çalışmaya dön|Back to work")}
          </button>
        </>
      )}
    </Modal>
  );
}
