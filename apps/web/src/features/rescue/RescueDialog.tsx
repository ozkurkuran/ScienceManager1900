import { useState } from "react";
import type { ReactNode } from "react";
import {
  RESCUE,
  RESCUE_LEAN,
  RESCUE_LOAN,
  RESCUE_PARTNER,
  burn,
  outlook,
  recentFalls,
  rescuePaths,
  rescueTerms,
  suggestedKeep,
  type RescuePath,
  type View,
} from "../../../../../packages/engine";
import type { Command } from "../../../../../packages/contracts";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { useNames } from "../../screens/common";
import { Line, Modal } from "./Modal";

/** The creditor meeting: up to three agreements, each with its exact price. */
export function RescueDialog({ onClose }: { onClose: () => void }) {
  const g = useView();
  const { view: v } = g;
  const { pick, money, day } = useI18n();
  const l = v.lab;
  const s = l.features?.rescue;
  const [keep, setKeep] = useState(() => suggestedKeep(l));
  if (!s?.open) return null;
  const kept = l.staff.includes(keep) ? keep : 0;
  const terms = rescueTerms(l, v.t, v.papers, kept);
  const paths = rescuePaths(s, v.t);
  const { balance } = outlook(l, v.t);
  return (
    <Modal title={pick("Alacaklılar toplantısı|Creditors’ meeting")} className="rescue-wide" onClose={onClose}>
      {(close) => {
        const sign = (command: Command) => {
          close();
          g.setSpeed(0);
          g.send(command);
        };
        return (
          <>
            <p className="rescue-lead">
              {pick(
                "Kasa bu haftanın giderlerine yetmedi. Alacaklılar kapıya kilit vurmak yerine seninle masaya oturdu. Laboratuvarı ayakta tutacak anlaşmayı sen seç.|The cash box could not cover this week’s costs. Instead of closing the doors, your creditors sat down with you. Choose the agreement that keeps the laboratory alive.",
              )}
            </p>
            <Stakes v={v} />
            {balance < 0 && (
              <p className="rescue-note">
                {format(
                  pick(
                    "Bugünkü ekiple her yıl yaklaşık {gap} açık veriyorsun. Borç ve ortaklık sana zaman kazandırır, bu açığı kapatmaz.|With today’s team you lose about {gap} a year. A loan or a partner buys time; neither closes that gap.",
                  ),
                  { gap: money(-balance) },
                )}
              </p>
            )}
            {terms.debt && (
              <p className="rescue-note" data-debt>
                {format(
                  pick(
                    "Bankaya hâlâ {left} borcun var ve bu borç silinmez. Hangi anlaşmayı seçersen seç, {first} tarihinden itibaren üç ayda bir {instalment} ödersin; son taksit {last}.|You still owe the bank {left}, and that debt is not cancelled. Whichever agreement you choose, you pay {instalment} every quarter from {first}; the last instalment is due {last}.",
                  ),
                  {
                    left: money(terms.debt.left),
                    instalment: money(terms.debt.instalment),
                    first: day(terms.debt.first),
                    last: day(terms.debt.last),
                  },
                )}
              </p>
            )}
            <div className="rescue-paths">
              {paths.includes(RESCUE_LOAN) && <Loan terms={terms.loan} sign={sign} />}
              {paths.includes(RESCUE_PARTNER) && (
                <Partner terms={terms.partner} partner={s.open!.partner!} sign={sign} />
              )}
              <Lean terms={terms.lean} keep={kept} setKeep={setKeep} sign={sign} />
            </div>
            <footer className="rescue-foot">
              <small>
                {format(
                  pick(
                    "Son gün {date}. O güne kadar giderleri alacaklılar karşılar. Cevap vermezsen küçülme planını onlar uygular.|Answer by {date}. Until then your creditors cover the costs. Without an answer they carry out the downsizing plan themselves.",
                  ),
                  { date: day(s.open!.due) },
                )}
              </small>
              <button type="button" className="btn" onClick={close}>
                {pick("Biraz düşüneyim|Let me think")}
              </button>
            </footer>
          </>
        );
      }}
    </Modal>
  );
}

/** How many rescues are left, said before it matters. */
function Stakes({ v }: { v: View }) {
  const { pick, day } = useI18n();
  const falls = recentFalls(v.lab.features?.rescue, v.t);
  const last = falls.length >= RESCUE.limit;
  return (
    <div className={"rescue-stakes" + (last ? " is-last" : "")}>
      <span className="rescue-seals" aria-hidden>
        {Array.from({ length: RESCUE.limit }, (_, i) => (
          <i key={i} className={i < falls.length ? "used" : ""} />
        ))}
      </span>
      <p>
        <strong>
          {last ? pick("Son kurtarma hakkın.|Your last rescue.") : pick("İlk kurtarma hakkın.|Your first rescue.")}
        </strong>{" "}
        {last
          ? format(
              pick(
                "{date} tarihinden önce yeniden iflas edersen kariyer biter.|Another insolvency before {date} ends the career.",
              ),
              { date: day(falls[0] + RESCUE.window) },
            )
          : pick(
              "On yıl içinde iki kez kurtarılabilirsin. Üçüncü iflas kariyeri bitirir.|You can be rescued twice in ten years. A third insolvency ends the career.",
            )}
      </p>
    </div>
  );
}

function Sheet({ title, motto, children, action }: { title: string; motto: string; children: ReactNode; action: ReactNode }) {
  return (
    <article className="rescue-path">
      <h3>{title}</h3>
      <p className="rescue-motto">{motto}</p>
      {children}
      {action}
    </article>
  );
}
type Sign = (command: Command) => void;
type Terms = ReturnType<typeof rescueTerms>;
const command = (i: RescuePath): Command => ({ type: "rescue", i });

function Loan({ terms, sign }: { terms: Terms["loan"]; sign: Sign }) {
  const { isBusy } = useView();
  const { pick, money, day } = useI18n();
  const { papers, bonus, instalments } = RESCUE.loan;
  return (
    <Sheet
      title={pick("Bankadan borç al|Take a bank loan")}
      motto={pick("Ekibin de cihazların da sende kalır.|You keep the whole team and every device.")}
      action={
        <button type="button" className="btn btn-primary" disabled={isBusy} onClick={() => sign(command(RESCUE_LOAN))}>
          {pick("Borcu imzala|Sign the loan")}
        </button>
      }
    >
      <dl>
        <Line label={pick("Bugün kasaya|Cash today")} tone="success">+{money(terms.cash)}</Line>
        <Line label={pick("Üç ayda bir taksit|Quarterly instalment")}>
          {instalments} × {money(terms.instalment)}
        </Line>
        <Line label={pick("İlk taksit|First instalment")}>{day(terms.first)}</Line>
        <Line label={pick("Toplam geri ödeme|Total repayment")} tone="danger">{money(terms.total)}</Line>
      </dl>
      <p>
        {format(
          pick(
            "Şart: iki yılda {papers} makale. Tutturursan {bonus} taksit silinir, tutturamazsan {bonus} taksit eklenir.|Condition: {papers} papers in two years. Meet it and {bonus} instalments are forgiven; miss it and {bonus} are added.",
          ),
          { papers, bonus },
        )}
      </p>
    </Sheet>
  );
}

function Partner({ terms, partner, sign }: { terms: Terms["partner"]; partner: number; sign: Sign }) {
  const { isBusy } = useView();
  const { pick, money, day } = useI18n();
  const names = useNames();
  return (
    <Sheet
      title={format(pick("{lab} ile ortak ol|Partner with {lab}"), { lab: names.lab(partner) })}
      motto={pick("Borç yok, ama başarını paylaşırsın.|No debt, but you share what you achieve.")}
      action={
        <button type="button" className="btn btn-primary" disabled={isBusy} onClick={() => sign(command(RESCUE_PARTNER))}>
          {pick("Ortaklığı imzala|Sign the partnership")}
        </button>
      }
    >
      <dl>
        <Line label={pick("Bugün kasaya|Cash today")} tone="success">+{money(terms.cash)}</Line>
        <Line label={pick("Ortağın payı, yılda yaklaşık|Partner’s share, about per year")} tone="danger">
          {money(terms.yearly)}
        </Line>
        <Line label={pick("Bitiş|Ends")}>{day(terms.until)}</Line>
        <Line label={pick("İtibar|Reputation")} tone="danger">−{terms.reputation}</Line>
      </dl>
      <p>
        {pick(
          "Üç yıl boyunca fonların, yayın gelirinin ve yıllık desteğin beşte biri ortağa gider. Gelirin düşerse payı da düşer.|For three years a fifth of your grants, publication income and yearly support goes to the partner. If you earn less, they get less.",
        )}
      </p>
    </Sheet>
  );
}

function Lean({ terms, keep, setKeep, sign }: { terms: Terms["lean"]; keep: number; setKeep: (i: number) => void; sign: Sign }) {
  const { view: v, isBusy } = useView();
  const { pick, money } = useI18n();
  const names = useNames();
  const specialists = v.lab.staff.filter(Boolean);
  return (
    <Sheet
      title={pick("Küçül ve yeniden başla|Downsize and start again")}
      motto={pick("Açığı kökünden kapatan tek yol, en acısı da bu.|The only path that closes the gap for good, and the hardest.")}
      action={
        <button
          type="button"
          className="btn btn-primary"
          disabled={isBusy}
          onClick={() => sign({ type: "rescue", i: RESCUE_LEAN, n: keep })}
        >
          {pick("Küçülme planını uygula|Carry out the plan")}
        </button>
      }
    >
      {specialists.length > 0 && (
        <label className="rescue-keep">
          {pick("Yanında kalacak kişi|Who stays with you")}
          <select value={keep} onChange={(e) => setKeep(Number(e.target.value))}>
            {specialists.map((i) => (
              <option key={i} value={i}>
                {names.person(i)}
              </option>
            ))}
            <option value={0}>{pick("Kimse, tek başıma devam ederim|Nobody, I go on alone")}</option>
          </select>
        </label>
      )}
      <dl>
        <Line label={pick("Bugün kasaya|Cash today")} tone={terms.cash < 0 ? "danger" : "success"}>
          {terms.cash < 0 ? "−" : "+"}
          {money(Math.abs(terms.cash))}
        </Line>
        <Line label={pick("Haftalık gider|Weekly costs")}>
          {money(burn(v.lab))} → {money(terms.weekly)}
        </Line>
        <Line label={pick("Ayrılanlar|Leaving")}>
          {terms.gone.length ? terms.gone.map((i) => names.person(i)).join(", ") : "–"}
        </Line>
        {terms.sold > 0 && (
          <Line label={pick("Satılan cihaz|Devices sold")}>
            {terms.sold} · {money(terms.sales)}
          </Line>
        )}
      </dl>
      <p>
        {pick(
          "Tazminatlar bu tutardan düşüldü. İki yıl boyunca kira ve malzemede indirim alırsın. Kalanların morali bozulur, açtığın dallar sende kalır.|Severance is already deducted. Rent and supplies are cheaper for two years. Those who stay lose heart; the fields you opened remain yours.",
        )}
      </p>
    </Sheet>
  );
}
