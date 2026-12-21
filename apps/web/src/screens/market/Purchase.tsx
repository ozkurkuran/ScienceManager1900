import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { suppliersIn } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { runwayTone } from "../../game/runwayTone";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { useNames } from "../common";
import { plain } from "./display";
import { useMarket, type Offer } from "./model";
import { RunwayChange, Sprite, weeksLabel } from "./parts";

/** Reasons to think twice before paying for `offer`, as sentences. */
export function useWarnings(offer: Offer | undefined) {
  const m = useMarket();
  const { pick } = useI18n();
  if (!offer) return [];
  const notes: string[] = [];
  const next = m.after(offer);
  if (m.lab.cash >= offer.price && runwayTone(next) === "danger")
    notes.push(
      pick(
        "Satın alırsan kasada yaklaşık {n} haftalık gider kalır.|After buying, cash covers about {n} weeks of costs.",
      ).replace("{n}", String(next)),
    );
  if (!m.useful)
    notes.push(
      pick(
        "Bu cihaz açık araştırmalarından hiçbirine uymuyor.|This device fits none of your open research.",
      ),
    );
  return notes;
}

function Consequences({ offer }: { offer: Offer }) {
  const m = useMarket();
  const { t, pick, money } = useI18n();
  const next = m.after(offer);
  return (
    <dl className="gm-result">
      <div>
        <dt>{pick("Fiyat|Price")}</dt>
        <dd className="mono">{money(offer.price)}</dd>
      </div>
      <div>
        <dt>{pick("Kasa|Cash")}</dt>
        <dd className="mono">
          {money(m.lab.cash)} → {money(m.lab.cash - offer.price)}
        </dd>
      </div>
      <div>
        <dt>{t("stat.runway")}</dt>
        <dd className={"mono gm-" + runwayTone(next)}>
          ≈ {m.cashWeeks ?? "∞"} → {weeksLabel(t, next)}
        </dd>
      </div>
      <div>
        <dt>{pick("Boştayken haftalık gider|Weekly cost when idle")}</dt>
        <dd className="mono">
          +{money(m.idle)}
          {offer.delivery !== undefined && " · " + pick("teslimden sonra|after delivery")}
        </dd>
      </div>
      <div>
        <dt>{pick("Boş yer|Free slots")}</dt>
        <dd className="mono">
          {m.free} → {Math.max(0, m.free - 1)}
        </dd>
      </div>
    </dl>
  );
}

function Warning({ notes }: { notes: string[] }) {
  const { pick } = useI18n();
  if (!notes.length) return null;
  return (
    <p className="gm-warning" role="alert">
      <b>{pick("Kasa uyarısı|Cash warning")}</b>
      <span>{notes.join(" ")}</span>
    </p>
  );
}

function confirmLabel(
  pick: (s: string) => string,
  offer: Offer,
  warned: boolean,
) {
  if (warned) return pick("Yine de satın al|Buy anyway");
  return offer.kind === "stock" || offer.kind === "used"
    ? pick("Satın al|Buy")
    : pick("Sipariş ver|Place order");
}

/** Purchase confirmation (CZ_B): native modal dialog, Vazgeç focused first. */
export function ConfirmDialog() {
  const m = useMarket();
  const { send } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const ref = useRef<HTMLDialogElement>(null);
  const offer = m.buying!;
  const model = m.model!;
  const notes = useWarnings(offer);
  const close = () => m.confirm(undefined);
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  const name = plain(names.model(model));
  return (
    <dialog
      ref={ref}
      className="gm-dialog"
      aria-modal="true"
      aria-labelledby="gm-confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (!m.disabled && offer.action) {
            send(offer.action);
            close();
          }
        }}
      >
        <header>
          <Sprite model={model} scale={2} />
          <div>
            <small>{pick("Satın alma onayı|Purchase confirmation")}</small>
            <h2 id="gm-confirm-title">
              {pick("{device} alınsın mı?|Buy the {device}?").replace("{device}", name)}
            </h2>
            <small>
              {offer.name}
              {offer.description && " · " + offer.description}
            </small>
          </div>
        </header>
        <div className="gm-dialog-body">
          <Consequences offer={offer} />
          <Warning notes={notes} />
          {m.free === 0 && <p className="gm-warning">{m.t("market.full")}</p>}
        </div>
        <footer>
          <button type="button" className="gm-btn" autoFocus onClick={close}>
            {pick("Vazgeç|Cancel")}
          </button>
          {offer.kind !== "prototype" && m.prototype?.action && (
            <button
              type="button"
              className="gm-btn"
              onClick={() => m.confirm({ model, key: m.prototype!.key })}
            >
              {pick("Prototipe bak|See the prototype")}
            </button>
          )}
          <button
            className={"gm-btn " + (notes.length ? "gm-danger" : "gm-primary")}
            disabled={m.disabled || !offer.action}
          >
            {confirmLabel(pick, offer, notes.length > 0)}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

function BuyBox({
  title,
  offer,
  primary,
}: {
  title: string;
  offer: Offer;
  primary: boolean;
}) {
  const m = useMarket();
  const { pick, money } = useI18n();
  return (
    <div className="gm-buy-box">
      <div className="gm-buy-top">
        <b>{title}</b>
        <b className="mono">{money(offer.price)}</b>
      </div>
      <small>
        {offer.kind === "prototype" ? offer.description : offer.name + (offer.description ? " · " + offer.description : "")}
      </small>
      <div className="gm-buy-top">
        <RunwayChange offer={offer} />
        <button
          className={"gm-btn " + (primary ? "gm-primary" : "")}
          disabled={m.disabled || !offer.action}
          aria-label={title + " · " + money(offer.price)}
          onClick={() => m.confirm({ model: m.model!, key: offer.key })}
        >
          {primary ? pick("Satın al…|Buy…") : pick("Sipariş ver…|Order…")}
        </button>
      </div>
    </div>
  );
}

/** Fixed bar under the detail column; on phones a sticky "Alım seçenekleri". */
export function PurchaseBar({ options }: { options: () => void }) {
  const m = useMarket();
  const { t, pick, money } = useI18n();
  const notes = useWarnings(m.chosen);
  if (!m.chosen || !m.prototype) return null;
  return (
    <div className="gm-buy">
      {m.free === 0 ? (
        <p className="gm-warning" role="alert">
          <b>{t("market.full")}</b>
          <Link to="/campus">{t("nav.campus")} →</Link>
        </p>
      ) : (
        <Warning notes={notes} />
      )}
      <div className="gm-buy-boxes">
        <BuyBox title={pick("Satın al|Buy")} offer={m.chosen} primary />
        <BuyBox
          title={pick("Atölyede prototip|Workshop prototype")}
          offer={m.prototype}
          primary={false}
        />
      </div>
      <div className="gm-buy-mobile">
        <span>
          <b className="mono">{money(m.chosen.price)}</b> ·{" "}
          {pick("prototip|prototype")} {money(m.prototype.price)}
          <RunwayChange offer={m.chosen} prefix />
        </span>
        <button className="gm-btn gm-primary" onClick={options}>
          {pick("Alım seçenekleri|Purchase options")}
        </button>
      </div>
    </div>
  );
}

/** Mobile purchase page (CZ_M3): every source as a radio row, then the result. */
export function PurchasePage({
  back,
  heading,
}: {
  back: () => void;
  heading: React.Ref<HTMLHeadingElement>;
}) {
  const m = useMarket();
  const { send } = useView();
  const { t, pick, money } = useI18n();
  const names = useNames();
  const [key, setKey] = useState(m.chosen?.key ?? "stock");
  const offer = m.offers.find((o) => o.key === key) ?? m.offers[0];
  const notes = useWarnings(offer);
  if (!offer || m.model === undefined) return null;
  return (
    <section className="gm-purchase" aria-labelledby="gm-purchase-title">
      <div className="gm-mhead">
        <button className="gm-back" onClick={back} aria-label={pick("Geri|Back")}>
          <ArrowLeft size={18} aria-hidden />
        </button>
        <h2 id="gm-purchase-title" ref={heading} tabIndex={-1}>
          {plain(names.model(m.model))} · {pick("alım|purchase")}
        </h2>
        <span className="mono">
          {money(m.lab.cash)} · ≈{m.cashWeeks ?? "∞"} {pick("hf|wk")}
        </span>
      </div>
      <div className="gm-purchase-body">
        <fieldset className="gm-sources">
          <legend className="gm-eyebrow">{pick("Nereden alınsın|Where to buy")}</legend>
          {m.offers.map((o) => (
            <label key={o.key} className="gm-source">
              <input
                type="radio"
                name="gm-page-source"
                checked={o.key === offer.key}
                onChange={() => setKey(o.key)}
              />
              <span>
                <strong>{o.name}</strong>
                {o.description && <small>{o.description}</small>}
              </span>
              <span className="gm-source-price">
                <b className="mono">{money(o.price)}</b>
                <RunwayChange offer={o} />
              </span>
            </label>
          ))}
        </fieldset>
        {m.v.edition === 2 && (
          <p className="gm-muted">
            {t("market.suppliers", { n: suppliersIn(m.year) })}
          </p>
        )}
        <h3 className="gm-eyebrow">{pick("Sonuç|Result")}</h3>
        <Consequences offer={offer} />
        <Warning notes={notes} />
        {m.free === 0 && (
          <p className="gm-warning">
            {t("market.full")} <Link to="/campus">{t("nav.campus")} →</Link>
          </p>
        )}
      </div>
      <div className="gm-purchase-bar">
        <button className="gm-btn" onClick={back}>
          {pick("Vazgeç|Cancel")}
        </button>
        <button
          className={"gm-btn " + (notes.length ? "gm-danger" : "gm-primary")}
          disabled={m.disabled || !offer.action}
          onClick={() => {
            if (!offer.action) return;
            send(offer.action);
            back();
          }}
        >
          {confirmLabel(pick, offer, notes.length > 0)}
        </button>
      </div>
    </section>
  );
}
