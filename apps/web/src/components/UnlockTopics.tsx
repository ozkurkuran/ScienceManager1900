import { useEffect, useMemo } from "react";
import { deviceName } from "../../../../packages/content/instruments";
import { names as fieldNames } from "../../../../packages/content";
import { burn, profileFor } from "../../../../packages/engine";
import { useView } from "../game/client";
import { runwayAfter } from "../game/runwayAfter";
import { unlockOptions, type Unlock } from "../game/unlockTopics";
import { runway } from "../game/selectors";
import { format, useI18n } from "../i18n";
import { Link, navigate } from "../router";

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
    g.send(o.command);
    navigate("/research/proposals");
  };
  return (
    <>
      <p>
        {pick(
          "Elindeki dallarda başlatabileceğin konu kalmadı. Aşağıdaki adımlardan biri hemen yeni konu açar.|Your disciplines have no topic left to start. Each step below opens new topics right away.",
        )}
      </p>
      {options.map((o) => (
        <UnlockCard key={o.command.type + (o.command.d ?? o.command.i)} option={o} onChoose={() => choose(o)} />
      ))}
      {!options.length && (
        <p>{pick("Şu anda bütçene uygun bir seçenek yok.|No option fits your budget right now.")}</p>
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

function UnlockCard({ option: o, onChoose }: { option: Unlock; onChoose: () => void }) {
  const g = useView();
  const { pick, money } = useI18n();
  const hires = o.command.type === "recruit";
  const l = g.view.lab;
  const weeks = (n: number | null) => (n === null ? "∞" : String(n));
  const runwayText = format(pick("nakit ömrü {before} → {after} hf|cash runway {before} → {after} wk"), {
    before: weeks(runway(l.cash, burn(l))),
    after: weeks(runwayAfter(l, { cost: o.cost, [hires ? "hire" : "buy"]: o.command.i })),
  });
  return (
    <article className="unlock-card">
      <h3>{hires ? profileFor(o.command.d!)!.name : pick(deviceName(o.command.i!))}</h3>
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
      <button type="button" className="btn btn-primary" disabled={g.isBusy} onClick={onChoose}>
        {hires ? pick("İşe al ve dalı aç|Hire and open the field") : pick("Cihazı satın al|Buy device")}
      </button>
    </article>
  );
}
