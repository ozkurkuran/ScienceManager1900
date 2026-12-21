import {Retrofit} from "../../components/Retrofit";
import { useState } from "react";
import {
  active,
  condition,
  resaleValue,
  serviceFee,
} from "../../../../../packages/engine";
import { installedSigma } from "../../game/comparison";
import { useView } from "../../game/client";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { useDeviceKind, useNames } from "../common";
import { projectId } from "./display";
import { useMarket } from "./model";
import { Sprite, weeksLabel } from "./parts";

const SEGMENTS = 10;

/** Ten-step durability bar; the value is in its label, never a percentage. */
export function Durability({ value }: { value: number }) {
  const { t } = useI18n();
  const lit = Math.round((value / 100) * SEGMENTS);
  return (
    <span
      className="gm-durability"
      role="img"
      aria-label={t("ops.condition") + " " + value + "/100"}
    >
      {Array.from({ length: SEGMENTS }, (_, n) => (
        <i key={n} data-on={n < lit || undefined} />
      ))}
    </span>
  );
}

/** Weekly cost of a device standing idle: starter devices carry none. */
export function useIdleCost() {
  const { lab, idle } = useMarket();
  const starter = lab.management?.starter ?? Infinity;
  return (d: number) => (d >= starter ? idle : 0);
}

function ShelfCard({ d, open }: { d: number; open: boolean }) {
  const { view: v, acts, send } = useView();
  const { disabled } = useMarket();
  const { t, pick, money, num } = useI18n();
  const names = useNames();
  const kinds = useDeviceKind();
  const idleCost = useIdleCost();
  const [expanded, expand] = useState(false);
  const z = v.lab.devices[d];
  const p = v.lab.projects.findIndex((p) => active(p) && p.d === d);
  const status = z.broken ? 0 : condition(z);
  const service = acts.find(
    (a) => a.d === d && a.type === (z.broken ? "repair" : "calibrate"),
  );
  const sale = acts.find((a) => a.d === d && a.type === "sell");
  const assignments = acts.filter(
    (a) => a.type === "retool" && a.d === d && a.q !== v.lab.projects[p]?.q,
  );
  const starts = acts.filter((a) => a.type === "open" && a.d === d);
  const cost = idleCost(d);
  const shown = open || expanded;
  const panel = "gm-unit-actions-" + d;
  return (
    <article className="gm-unit" data-broken={z.broken || undefined}>
      <button
        type="button"
        className="gm-unit-head"
        aria-expanded={open ? undefined : expanded}
        aria-controls={open ? undefined : panel}
        disabled={open}
        onClick={() => expand(!expanded)}
      >
        <Sprite model={z.model} slot={d} scale={2} className="gm-unit-art" />
        <span className="gm-unit-copy">
          <strong>{names.device(d)}</strong>
          <small>
            {kinds.label(z.model)} · σ {num(installedSigma(v, d), 2)}
          </small>
          <Durability value={status} />
          <small className="mono">
            {t("ops.condition")} {status}/100
          </small>
        </span>
      </button>
      <p className="gm-unit-state">
        {z.broken ? (
          <b className="gm-bad">{pick("Arızalı|Broken")}</b>
        ) : p >= 0 ? (
          <Link to={"/research/" + v.lab.projects[p].q}>
            {pick("Kullanımda|In use")} · {projectId(p)}
            {open && " " + names.topic(v.lab.projects[p].q)}
          </Link>
        ) : (
          <span>
            {pick("Kullanıma hazır · boşta|Ready · idle")}
            {cost > 0 &&
              " · " +
                pick("haftada {n} gider|costs {n} a week").replace(
                  "{n}",
                  money(cost),
                )}
          </span>
        )}
      </p>
      {shown && (
        <div className="gm-unit-actions" id={panel}>
          <Retrofit d={d} graphic />
          <button
            className="gm-btn"
            disabled={disabled || !service}
            onClick={() => service && send(service)}
          >
            {t(z.broken ? "device.repair" : "device.calibrate")} ·{" "}
            {money(serviceFee(z, v.t))}
          </button>
          <Link className="gm-btn" to="/devices/workshop">
            {pick("Atölyeye gönder|Send to workshop")}
          </Link>
          {assignments.length > 0 && (
            <select
              className="gm-btn"
              aria-label={pick("Bir projeye ata|Assign to a project")}
              value=""
              disabled={disabled}
              onChange={(e) => {
                if (e.target.value) send(assignments[Number(e.target.value)]);
              }}
            >
              <option value="">{pick("Bir projeye ata|Assign to a project")}</option>
              {assignments.map((a, i) => (
                <option key={a.q + "-" + a.m} value={i}>
                  {names.topic(a.q!)} · {names.method(a.q!, a.m!)}
                </option>
              ))}
            </select>
          )}
          {starts.length > 0 && (
            <Link className="gm-btn" to={"/research/new/" + starts[0].q}>
              {pick("Yeni araştırma|New research")}
            </Link>
          )}
          <button
            className="gm-btn"
            disabled={disabled || !sale}
            title={t("device.sellHint")}
            onClick={() => sale && send(sale)}
          >
            {t("device.sell")} · {money(resaleValue(v.lab, d, v.t, v.papers))}
          </button>
        </div>
      )}
    </article>
  );
}

/** Desktop shelf (left column): owned devices, free slots, links, cash note. */
export function Shelf({ heading }: { heading?: React.Ref<HTMLHeadingElement> }) {
  const { lab, free, cashWeeks, t } = useMarket();
  const { pick, money } = useI18n();
  const idleCost = useIdleCost();
  const idleCount = lab.devices.filter(
    (_, d) => !lab.projects.some((p) => active(p) && p.d === d),
  ).length;
  const paying = lab.devices.some(
    (_, d) =>
      idleCost(d) > 0 && !lab.projects.some((p) => active(p) && p.d === d),
  );
  return (
    <aside className="gm-shelf" aria-labelledby="gm-shelf-title">
      <div className="gm-shelf-head">
        <h2 id="gm-shelf-title" ref={heading} tabIndex={-1}>
          {pick("Cihazlarım|My devices")} · {lab.devices.length}
        </h2>
        <small>
          {pick("Boş yer|Free slots")} {free}
        </small>
      </div>
      <div className="gm-shelf-list">
        {lab.devices.map((_, d) => (
          <ShelfCard key={d} d={d} open={false} />
        ))}
        <p className="gm-shelf-note">
          {idleCount > 0
            ? paying
              ? pick(
                  "Boştaki cihazlar haftada gider yazar.|Idle devices add a weekly cost.",
                )
              : pick(
                  "Boştaki başlangıç cihazları gider yazmaz.|Idle starter devices cost nothing.",
                )
            : pick(
                "Bütün cihazlar bir projede çalışıyor.|Every device is working on a project.",
              )}
        </p>
        <Link to="/labs">{pick("Laboratuvar ve cihazlar|Lab and devices")} →</Link>
        <Link to="/devices/workshop">{t("nav.workshop")} →</Link>
      </div>
      <div className="gm-cash-note">
        <b>
          {t("stat.cash")} {money(lab.cash)} · ≈ {weeksLabel(t, cashWeeks)}
        </b>
        <small>
          {pick(
            "Fiyatların yanındaki {n} → n hf, alımdan sonra kasanın kaç hafta yeteceğini gösterir.|The {n} → n wk next to prices shows how many weeks cash lasts after buying.",
          ).replace("{n}", String(cashWeeks ?? "∞"))}
        </small>
      </div>
    </aside>
  );
}

/** Mobile "Cihazlarım" page: every device with its actions shown. */
export function OwnedPage() {
  const { lab, free } = useMarket();
  const { pick } = useI18n();
  const ready = lab.devices.filter((z) => !z.broken).length;
  return (
    <section className="gm-owned-page" aria-label={pick("Cihazlarım|My devices")}>
      <div className="gm-owned-sum">
        <b>
          {lab.devices.length} {pick("cihaz|devices")} ·{" "}
          {pick("kullanıma hazır|ready")} {ready}
        </b>
        <small>
          {pick("Boş yer|Free slots")} {free}
        </small>
      </div>
      {lab.devices.map((_, d) => (
        <ShelfCard key={d} d={d} open />
      ))}
      <Link to="/labs">{pick("Laboratuvarda yerleşimi gör|See the lab layout")} →</Link>
      <Link to="/devices/workshop">{pick("Atölye ve bakım|Workshop and upkeep")} →</Link>
    </section>
  );
}
