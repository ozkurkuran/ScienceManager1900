import { useState } from "react";
import { SearchX } from "lucide-react";
import { deviceSigma, deviceYear } from "../../../../../packages/engine";
import { useI18n } from "../../i18n";
import { useDeviceKind, useNames } from "../common";
import { Directory } from "../Equipment";
import { plain, projectId, seasonOf } from "./display";
import { QUICK, useMarket, type Quick } from "./model";
import { RunwayChange, Sprite } from "./parts";

const PAGE = 18;

function Card({ i, open }: { i: number; open: (i: number) => void }) {
  const m = useMarket();
  const { pick, money, num } = useI18n();
  const names = useNames();
  const kinds = useDeviceKind();
  const projects = m.compatible(i);
  const count = m.owned(i);
  const used = m.usedModels.has(i);
  const offer = { key: "card", kind: "stock" as const, name: "", price: m.price(i) };
  return (
    <button
      className="gm-card"
      aria-pressed={m.model === i}
      onClick={() => open(i)}
    >
      <Sprite model={i} scale={2} className="gm-card-art" />
      {(projects.length > 0 || count > 0 || used) && (
        <span className="gm-badges">
          {projects.length > 0 && (
            <span className="gm-chip gm-chip-gold">
              {projects.map(({ index }) => projectId(index)).join(", ")}{" "}
              {pick("ile uyumlu|compatible")}
            </span>
          )}
          {count > 0 && (
            <span className="gm-chip gm-chip-green">
              {pick("Bende|Owned")} {count}
            </span>
          )}
          {used && (
            <span className="gm-chip gm-chip-sand">{pick("İkinci el|Second-hand")}</span>
          )}
        </span>
      )}
      <span className="gm-card-copy">
        <strong>{plain(names.model(i))}</strong>
        <small>
          {kinds.label(i)} · <span className="mono">{deviceYear(i)}</span> · σ{" "}
          {num(deviceSigma(m.lab, i), 2)}
        </small>
      </span>
      <span className="gm-card-price">
        <b className="mono">{money(m.price(i))}</b>
        <RunwayChange offer={offer} />
      </span>
    </button>
  );
}

export function Catalog({
  heading,
  open,
}: {
  heading?: React.Ref<HTMLHeadingElement>;
  open: (i: number) => void;
}) {
  const m = useMarket();
  const { pick, money, t } = useI18n();
  const [limit, setLimit] = useState(PAGE);
  const { catalogue, quick, setQuick } = m;
  const toggle = (key: Quick) => {
    setQuick(quick.includes(key) ? quick.filter((k) => k !== key) : [...quick, key]);
    setLimit(PAGE);
  };
  return (
    <section className="gm-catalogue" aria-labelledby="gm-catalogue-title">
      <div className="gm-catalogue-head">
        <div>
          <span className="gm-eyebrow">
            {pick("Katalog|Catalogue")} · {pick(seasonOf(m.v.t))} {m.year}
          </span>
          <h1 id="gm-catalogue-title" ref={heading} tabIndex={-1}>
            {pick("Bilimsel aletler|Scientific instruments")}
          </h1>
        </div>
        <span className="mono" aria-live="polite">
          {catalogue.result.length} / {catalogue.total} {pick("cihaz|devices")}
        </span>
      </div>
      <div className="gm-filters">{catalogue.filters}</div>
      <div className="gm-quick" role="group" aria-label={pick("Hızlı süzgeçler|Quick filters")}>
        {(Object.keys(QUICK) as Quick[]).map((key) => (
          <button
            key={key}
            className="gm-chip-btn"
            aria-pressed={quick.includes(key)}
            onClick={() => toggle(key)}
          >
            {pick(QUICK[key])}
          </button>
        ))}
        {(catalogue.filtered || quick.length > 0) && (
          <button
            className="gm-chip-btn gm-clear"
            onClick={() => {
              catalogue.clear();
              setQuick([]);
              m.select(undefined);
              setLimit(PAGE);
            }}
          >
            {pick("Temizle|Clear")}
          </button>
        )}
      </div>
      <p className="gm-legend">
        {catalogue.result.length} / {catalogue.total} {pick("cihaz|devices")} ·{" "}
        <span className="mono">{m.cashWeeks ?? "∞"} → n</span>{" "}
        {pick(
          "hf: alımdan sonra kasanın yeteceği hafta|wk: weeks the cash lasts after buying",
        )}{" "}
        · {t("stat.cash")} {money(m.lab.cash)}
      </p>
      <div className="gm-results">
        {catalogue.outside && (
          <p className="gm-note">
            {pick(
              "Bu dal kurumunuzda açık değil.|This discipline is not open at your institute.",
            )}
          </p>
        )}
        <div className="gm-grid">
          {catalogue.result.slice(0, limit).map((i) => (
            <Card key={i} i={i} open={open} />
          ))}
        </div>
        {catalogue.result.length === 0 && (
          <p className="gm-empty">
            <SearchX size={20} aria-hidden />{" "}
            {pick(
              "Bu dönemde seçiminize uygun cihaz yok.|No matching devices in this period.",
            )}
          </p>
        )}
        {limit < catalogue.result.length && (
          <button className="gm-btn gm-more" onClick={() => setLimit(limit + PAGE)}>
            {pick("Daha fazla cihaz|More devices")} ·{" "}
            {catalogue.result.length - limit}
          </button>
        )}
        <Directory year={m.v.edition === 2 ? m.year : 2026} />
      </div>
    </section>
  );
}
