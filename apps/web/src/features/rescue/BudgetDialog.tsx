import { useView } from "../../game/client";
import { planFor, trimOptions } from "../../game/advice";
import { format, useI18n } from "../../i18n";
import { navigate } from "../../router";
import { useNames } from "../../screens/common";
import { keepTeam } from "./events";
import { Line, Modal } from "./Modal";

/** The yearly balance, and what each departure would change. */
export function BudgetDialog({ onClose }: { onClose: () => void }) {
  const g = useView();
  const { view: v, acts } = g;
  const { pick, money } = useI18n();
  const names = useNames();
  const now = planFor(v, 0);
  const signed = (n: number) => (n < 0 ? "−" : "+") + money(Math.abs(n));
  const tone = (n: number) => (n < 0 ? "danger" : "success");
  return (
    <Modal title={pick("Bütçe masası|Budget desk")} onClose={onClose}>
      {(close) => {
        const go = (path: string) => {
          close();
          navigate(path);
        };
        return (
          <>
            <dl>
              <Line label={pick("Yılda beklenen gelir|Expected yearly income")}>{money(now.income)}</Line>
              <Line label={pick("Yıllık gider|Yearly costs")}>{money(now.cost)}</Line>
              <Line label={pick("Yıllık denge|Yearly balance")} tone={tone(now.balance)}>
                {signed(now.balance)}
              </Line>
              <Line label={pick("Kasa: bugün → bir yıl sonra|Cash: today → in a year")} tone={tone(now.later)}>
                {money(now.cash)} → {signed(now.later)}
              </Line>
            </dl>
            <small>
              {pick(
                "Temkinli tahmin: son iki yılın ortalaması, yayın gelirinin yarısı. Ödüller sayılmadı.|A prudent estimate: the average of the last two years with half of the publication income. Prizes are left out.",
              )}
            </small>
            <h3>
              {now.balance < 0
                ? pick("Daha küçük bir ekip ne değiştirir?|What would a smaller team change?")
                : pick("Ekip bütçeye sığıyor|The team fits the budget")}
            </h3>
            <ul className="rescue-team">
              {trimOptions(v).map(({ i, plan, skill }) => {
                const leave = acts.find((c) => c.type === "dismiss" && c.i === i);
                return (
                  <li key={i}>
                    <span>
                      <strong>{names.person(i)}</strong>
                      <small>
                        {pick("Beceri|Skill")} {skill} · {pick("ayrılırsa yıllık denge|yearly balance without them")}{" "}
                        <b className={"tone-" + tone(plan.balance)}>{signed(plan.balance)}</b>
                      </small>
                    </span>
                    {leave ? (
                      <button
                        type="button"
                        className="btn"
                        disabled={g.isBusy}
                        aria-label={format(pick("{name} ile yolları ayır|Part ways with {name}"), { name: names.person(i) })}
                        onClick={() => {
                          close();
                          g.setSpeed(0);
                          g.send(leave);
                        }}
                      >
                        {pick("Yolları ayır|Part ways")}
                      </button>
                    ) : (
                      <small>{pick("Projesi sürüyor|On a project")}</small>
                    )}
                  </li>
                );
              })}
            </ul>
            <p>
              {pick(
                "Ayrılanın açtığı dal sende kalır; kurucu ve kalanlar o dalda çalışmayı sürdürebilir.|The field a departing specialist opened stays yours: you and the others can keep working in it.",
              )}
            </p>
            <footer className="rescue-foot">
              <button type="button" className="btn" onClick={() => go("/finance/funds")}>
                {pick("Fonlara bak|See grants")}
              </button>
              <button type="button" className="btn" onClick={() => go("/staff")}>
                {pick("Ücretli iş bul|Find paid work")}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  keepTeam(v);
                  close();
                }}
              >
                {pick("Ekip kalsın, bir yıl sonra hatırlat|Keep the team, remind me in a year")}
              </button>
            </footer>
          </>
        );
      }}
    </Modal>
  );
}
