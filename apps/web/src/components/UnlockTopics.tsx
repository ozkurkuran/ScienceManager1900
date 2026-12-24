import { useEffect, useMemo } from "react";
import { deviceName } from "../../../../packages/content/instruments";
import { names as fieldNames } from "../../../../packages/content";
import { burn, profileFor } from "../../../../packages/engine";
import { useView } from "../game/client";
import { runwayAfter } from "../game/runwayAfter";
import { planFor } from "../game/advice";
import { tooExpensive, unlockOptions, type Unlock } from "../game/unlockTopics";
import { openPanel } from "../features/rescue/events";
import { runway } from "../game/selectors";
import { format, useI18n } from "../i18n";
import { Link, navigate } from "../router";
import { useNames } from "../screens/common";
import "./UnlockTopics.css";
import { FictionMark } from "../features/chapters/FictionMark";

export const openUnlock = () => window.dispatchEvent(new Event("sm1900:unlock"));

/** Out of topics: up to three scientists and one device, each with its price and effect. */
export function UnlockTopics({ close }: { close: () => void }) {
  const g = useView();
  const { view: v, acts } = g;
  const { pick } = useI18n();
  const options = useMemo(() => unlockOptions(v, acts), [v, acts]);
  // Weeks must not pass behind the dialog.
  useEffect(() => g.setSpeed(0), []);
  const choose = (o: Unlock) => {
    close();
    g.setSpeed(0);
    if (o.replaces !== undefined) g.send({ type: "dismiss", i: o.replaces });
    g.send(o.command);
    navigate("/research/proposals");
  };
  return (
    <>
      <p>
        {pick(
          options.length
            ? "Elindeki dallarda başlatabileceğin konu kalmadı. Aşağıdaki adımlardan biri hemen yeni konu açar.|Your disciplines have no topic left to start. Each step below opens new topics right away."
            : "Elindeki dallarda başlatabileceğin konu kalmadı.|Your disciplines have no topic left to start.",
        )}
      </p>
      {options.map((o) => (
        <UnlockCard key={o.command.type + (o.command.d ?? o.command.i)} option={o} onChoose={() => choose(o)} />
      ))}
      {!options.length && <CheaperWays close={close} />}
      {options.length > 0 && (
        <small>
          {pick(
            "Tahmin temkinli: yeni gelenin yazacağı makaleler sayılmadı.|The estimate is prudent: papers a newcomer may write are not counted.",
          )}
        </small>
      )}
      <small>
        {pick(
          "Yeni dal kalıcıdır; araştırmanı birbirine uzak dallara yaymak ekibi yavaşlatır.|A new discipline is permanent; spreading over distant fields slows the team.",
        )}{" "}
        <Link to="/staff/hiring">{pick("Tüm adaylar|All candidates")}</Link>
      </small>
    </>
  );
}

/** Nothing affordable opens a topic: say why, and what costs less. */
function CheaperWays({ close }: { close: () => void }) {
  const { view: v, acts } = useView();
  const { pick, money } = useI18n();
  const refused = useMemo(() => tooExpensive(v, acts), [v, acts]);
  return (
    <>
      <p>
        <strong>{pick("Şu anda bütçene uygun bir seçenek yok.|No option fits your budget right now.")}</strong>{" "}
        {refused &&
          format(
            pick(
              "En hafif seçenek {name}. Onunla yıllık denge {balance} olur ve kasan bunu uzun süre taşıyamaz.|The lightest option is {name}. It would bring the yearly balance to {balance}, and your cash cannot carry that for long.",
            ),
            { name: profileFor(refused.command.d!)!.name, balance: money(refused.plan.balance) },
          )}
      </p>
      <h3>{pick("Daha ucuz yollar|Cheaper ways forward")}</h3>
      <ul className="unlock-cheaper">
        <li>
          {pick(
            "Bekle. Yeni bulgular ve dönemler, elindeki dallarda kendiliğinden konu açar.|Wait. New findings and periods open topics in your own fields by themselves.",
          )}
        </li>
        <li>
          {pick("Boştaki araştırmacıya ücretli iş ver.|Give idle researchers paid work.")}{" "}
          <Link to="/staff">{pick("Ekibe git|Go to the team")}</Link>
        </li>
        <li>
          {pick("Fon başvurusu yap.|Apply for a grant.")}{" "}
          <Link to="/finance/funds">{pick("Fonlara bak|See grants")}</Link>
        </li>
        {v.lab.staff.length > 1 && (
          <li>
            {pick("Daha küçük bir ekiple devam et.|Go on with a smaller team.")}{" "}
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                close();
                openPanel("budget");
              }}
            >
              {pick("Bütçe masasını aç|Open the budget desk")}
            </button>
          </li>
        )}
      </ul>
    </>
  );
}

/** What the step costs over a year, and what is left when that year ends. */
function YearAhead({ option: o }: { option: Unlock }) {
  const { view: v } = useView();
  const { pick, money } = useI18n();
  const extra = o.cost + o.plan.cost - planFor(v, 0).cost;
  const signed = (n: number) => (n < 0 ? "−" : "+") + money(Math.abs(n));
  return (
    <dl className="unlock-year">
      <div>
        <dt>{pick("Bir yılda ek gider|Extra cost over a year")}</dt>
        <dd>{money(Math.max(0, extra))}</dd>
      </div>
      <div>
        <dt>{pick("Yıllık denge|Yearly balance")}</dt>
        <dd className={o.plan.balance < 0 ? "short" : undefined}>{signed(o.plan.balance)}</dd>
      </div>
      <div>
        <dt>{pick("Bir yıl sonra kasada|Cash after a year")}</dt>
        <dd className={o.plan.later < 0 ? "short" : undefined}>{money(o.plan.later)}</dd>
      </div>
    </dl>
  );
}

function UnlockCard({ option: o, onChoose }: { option: Unlock; onChoose: () => void }) {
  const g = useView();
  const { pick, money } = useI18n();
  const names = useNames();
  const hires = o.command.type === "recruit";
  const l = g.view.lab;
  const weeks = (n: number | null) => (n === null ? "∞" : String(n));
  const runwayText = format(pick("nakit ömrü {before} → {after} hf|cash runway {before} → {after} wk"), {
    before: weeks(runway(l.cash, burn(l))),
    after: weeks(runwayAfter(o.replaces === undefined ? l : { ...l, staff: l.staff.filter((i) => i !== o.replaces) }, { cost: o.cost, [hires ? "hire" : "buy"]: o.command.i })),
  });
  return (
    <article className="unlock-card">
      <h3>{hires ? profileFor(o.command.d!)!.name : pick(deviceName(o.command.i!))} <FictionMark person={hires ? o.command.d : undefined} device={hires ? undefined : o.command.i} /></h3>
      <p>
        <strong>{format(pick("{n} konu açılır|Opens {n} topics"), { n: o.topics })}</strong>
        {hires && " · " + o.opens.map((code) => pick(fieldNames[code])).join(", ")}
      </p>
      <p>
        {hires
          ? format(pick("İşe giriş {cost} · haftalık maaş {weekly}|Signing cost {cost} · weekly salary {weekly}"), {
              cost: money(o.cost),
              weekly: money(o.weekly),
            })
          : format(pick("Fiyat {cost}|Price {cost}"), { cost: money(o.cost) })}
        {" · " + runwayText}
      </p>
      {o.replaces !== undefined && (
        <p>
          {format(
            pick(
              "Bütçe bir maaş daha taşımıyor, bu yüzden {name} ayrılır. Açtığı dal sende kalır.|The budget cannot carry another salary, so {name} leaves. The field they opened stays yours.",
            ),
            { name: names.person(o.replaces) },
          )}
        </p>
      )}
      <YearAhead option={o} />
      <button type="button" className="btn btn-primary" disabled={g.isBusy} onClick={onChoose}>
        {o.replaces !== undefined
          ? pick("Yer değiştir ve dalı aç|Swap and open the field")
          : hires
            ? pick("İşe al ve dalı aç|Hire and open the field") : pick("Cihazı satın al|Buy device")}
      </button>
    </article>
  );
}
