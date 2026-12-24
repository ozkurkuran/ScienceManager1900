import { useState } from "react";
import { yearAt } from "../../../../../packages/engine";
import { Card } from "../../components/ui";
import { useView } from "../../game/client";
import { ownPapers } from "../../game/selectors";
import { careerKey } from "../../game/stageRules";
import { format, useI18n } from "../../i18n";
import { navigate } from "../../router";
import { offersFuture } from "./future";
import "./future.css";

const STOPPED = "sm1900.future.stopped";
const LAST_REAL_YEAR = 2026;

function readStopped(): string | null {
  try {
    return sessionStorage.getItem(STOPPED);
  } catch {
    return null;
  }
}
function markStopped(career: string): void {
  try {
    sessionStorage.setItem(STOPPED, career);
  } catch {
    // Storage may be blocked; the full question then returns on the next visit.
  }
}

/** End of 2026: stop here, or go on with the same institute into invented years. */
export function GoOn() {
  const { view: v, room, isBusy, send, opening } = useView();
  const { pick } = useI18n();
  const career = careerKey(opening?.seed ?? "", v.identity);
  const [stopped, setStopped] = useState(() => readStopped() === career);
  if (!offersFuture(v, room)) return null;
  const goOn = () => {
    send({ type: "future" });
    navigate("/");
  };
  const stop = () => {
    markStopped(career);
    setStopped(true);
  };
  const goOnButton = (
    <button type="button" className="btn" disabled={isBusy} onClick={goOn}>
      {pick("2100’e doğru devam et|Go on towards 2100")}
    </button>
  );
  if (stopped)
    return (
      <Card className="ch-goon">
        <div className="ch-goon-later">
          <p>{pick("Kariyerin 2026’da tamamlandı. Fikrin değişirse aynı laboratuvar seni bekliyor.|Your career ended in 2026. If you change your mind, the same laboratory is waiting.")}</p>
          {goOnButton}
        </div>
      </Card>
    );
  return (
    <Card className="ch-goon" title={pick("Tarih burada bitiyor, kurumun bitmek zorunda değil|History ends here, your institute need not")}>
      <p>
        {pick("2026’dan sonraki konuları, cihazları ve insanları biz uydurduk; 2100’e kadar aynı ekip, aynı para ve aynı binayla sürdürebilirsin.|We invented the topics, instruments and people after 2026; you can carry on until 2100 with the same team, money and building.")}{" "}
        {pick("Şimdi bitirirsen de kapı açık kalır: bu kayda dönüp istediğin gün devam edebilirsin.|If you finish now the door stays open: return to this save and go on whenever you like.")}
      </p>
      <div className="ch-goon-ways">
        <section>
          <h3>{pick("Burada bitir|Finish here")}</h3>
          <p>{pick("Sonuçların, kariyer kartın ve hatıran aşağıda.|Your results, career card and keepsake are below.")}</p>
          <button type="button" className="btn" onClick={stop}>
            {pick("2026’da bitir|Finish in 2026")}
          </button>
        </section>
        <section>
          <h3>{pick("Kurguya geç|Step into fiction")}</h3>
          <p>{pick("Yeni bölüm ilk haftada başlar, puanın ve arşivin seninle gelir.|A new chapter opens in the first week; your score and archive come with you.")}</p>
          {goOnButton}
        </section>
      </div>
    </Card>
  );
}

/** Last screen of a career that reached the end of 2100. */
export function CenturyEnd() {
  const { view: v } = useView();
  const { pick } = useI18n();
  if (!v.future || !v.over || v.lab.dead) return null;
  const papers = ownPapers(v);
  const history = papers.filter((p) => yearAt(p.t) <= LAST_REAL_YEAR).length;
  const count = (n: number) => format(pick("{n} makale|{n} papers"), { n });
  return (
    <Card className="ch-goon">
      <p>
        {pick("Gaz lambasıyla açılan kapı 2100’de hâlâ açık. Rafta önce tarihin defterleri, ardından senin hayal ettiğin yıllar duruyor.|The door that opened by gaslight is still open in 2100. On the shelf the notebooks of history come first, then the years you imagined.")}
      </p>
      <dl className="ch-century">
        <div>
          <dt>1900–2026</dt>
          <dd>{count(history)}</dd>
        </div>
        <div>
          <dt>
            2027–2100 <span className="fiction-mark">{pick("Kurgu|Fiction")}</span>
          </dt>
          <dd>{count(papers.length - history)}</dd>
        </div>
      </dl>
    </Card>
  );
}
