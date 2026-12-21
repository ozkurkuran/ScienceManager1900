import { useState } from "react";
import {
  breakRate,
  condition,
  deviceSigma,
  suppliersIn,
} from "../../../../../packages/engine";
import {
  installedRisk,
  installedSigma,
  placement,
  researchNeeds,
} from "../../game/comparison";
import { rating } from "../../game/ratings";
import { marketModels } from "../../game/selectors";
import { useI18n } from "../../i18n";
import { Compare } from "../Comparison";
import { useDeviceKind, useNames } from "../common";
import { DeviceProfile, deviceParts } from "../Profiles";
import { plain } from "./display";
import { useMarket } from "./model";
import { RunwayChange } from "./parts";
import { useIdleCost } from "./Shelf";
import { upkeepKey } from "./Summary";

/** "Tedarikçiler": stock and supplier orders as radio rows. */
export function Suppliers({ model }: { model: number }) {
  const m = useMarket();
  const { t, pick, money, day } = useI18n();
  const names = useNames();
  return (
    <>
      <h3 className="gm-eyebrow">
        {pick("Tedarikçi teklifleri|Supplier offers")} · {m.purchases.length}
      </h3>
      {m.outside && (
        <p className="gm-note">
          {pick(
            "Kurumunuzda bu cihazı kullanabilecek bir dal yok.|None of your departments can use this device.",
          )}
        </p>
      )}
      {m.pending && (
        <p className="gm-note">
          {plain(names.model(m.pending.model))} ·{" "}
          {pick("Beklenen teslimat|Pending delivery")} · {day(m.pending.due)}
        </p>
      )}
      <fieldset className="gm-sources">
        <legend className="gm-sr">
          {pick("Satın alma kaynağı|Purchase source")} · {plain(names.model(model))}
        </legend>
        {m.purchases.map((offer) => (
          <label key={offer.key} className="gm-source">
            <input
              type="radio"
              name="gm-source"
              checked={m.chosen?.key === offer.key}
              onChange={() => m.setSource(offer.key)}
            />
            <span>
              <strong>{offer.name}</strong>
              {offer.description && <small>{offer.description}</small>}
            </span>
            <span className="gm-source-price">
              <b className="mono">{money(offer.price)}</b>
              <RunwayChange offer={offer} />
            </span>
          </label>
        ))}
      </fieldset>
      {m.vendors.length > 0 ? (
        <p className="gm-muted">
          {pick(
            "Ödeme peşin. Sipariş bir cihaz yeri ayırır.|Prepaid orders reserve a device slot.",
          )}
        </p>
      ) : (
        !m.pending && (
          <p className="gm-muted">
            {pick(
              "Bu model için sipariş teklifi yok.|There are no supplier quotes for this model.",
            )}
          </p>
        )
      )}
      {m.v.edition === 2 && (
        <p className="gm-muted">{t("market.suppliers", { n: suppliersIn(m.year) })}</p>
      )}
    </>
  );
}

type Column = {
  key: string;
  name: string;
  role: string;
  usable: boolean;
  sigma: number;
  methods: string;
  risk: number;
  idle: number;
  condition: number | null;
  score: number;
  /** Takes the column out of the table (owned devices and catalogue picks). */
  remove?: () => void;
};

/** Catalogue models the player may add next to the candidate. */
const EXTRA_COLUMNS = 2;

/** "Karşılaştır": candidate against owned devices, best value per row starred. */
export function CompareTable({ model }: { model: number }) {
  const m = useMarket();
  const { t, pick, num, money } = useI18n();
  const names = useNames();
  const kinds = useDeviceKind();
  const idleCost = useIdleCost();
  const [hidden, hide] = useState<number[]>([]);
  const [added, setAdded] = useState<number[]>([]);
  const inventory = marketModels(m.v);
  const extras = added.filter((i) => i !== model && inventory.includes(i));
  /** A catalogue model as it would arrive: new, at the market's per-model values. */
  const catalogColumn = (i: number, role: string, remove?: () => void): Column => ({
    key: "c" + i,
    name: plain(names.model(i)),
    role,
    usable: true,
    sigma: placement(m.v, i)?.sigma ?? deviceSigma(m.lab, i),
    methods: kinds.methods(i),
    risk: breakRate(m.lab, i, m.v.t + 1),
    idle: m.idle,
    condition: null,
    score: rating(deviceParts(i, m.v)),
    remove,
  });
  const columns: Column[] = [
    catalogColumn(model, pick("aday|candidate")),
    ...m.lab.devices.flatMap((z, d) =>
      hidden.includes(d)
        ? []
        : [
            {
              key: "d" + d,
              name: plain(names.device(d)),
              role: pick("bende|owned"),
              usable: !z.broken,
              sigma: installedSigma(m.v, d),
              methods: kinds.methods(z.model),
              risk: installedRisk(m.v, d),
              idle: idleCost(d),
              condition: z.broken ? 0 : condition(z),
              score: rating(deviceParts(z.model, m.v)),
              remove: () => hide([...hidden, d]),
            },
          ],
    ),
    ...extras.map((i) =>
      catalogColumn(i, pick("katalog|catalogue"), () => setAdded(added.filter((a) => a !== i))),
    ),
  ];
  const choices = inventory.filter((i) => i !== model && !extras.includes(i));
  const best = (value: (c: Column) => number, high = false) => {
    const values = columns.filter((c) => c.usable).map(value);
    if (new Set(values).size < 2) return undefined;
    return high ? Math.max(...values) : Math.min(...values);
  };
  const star = (text: string, on: boolean) =>
    on ? (
      <b>
        {text} <span aria-label={pick("en iyi|best")}>★</span>
      </b>
    ) : (
      text
    );
  const rows: [string, (c: Column) => React.ReactNode][] = [];
  const sigmaBest = best((c) => c.sigma);
  const riskBest = best((c) => c.risk);
  const idleBest = best((c) => c.idle);
  const conditionBest = best((c) => c.condition ?? 100, true);
  const scoreBest = best((c) => c.score, true);
  rows.push(
    [
      pick("Ölçüm saçılımı σ|Measurement scatter σ"),
      (c) => star(num(c.sigma, 2), c.usable && c.sigma === sigmaBest),
    ],
    [t("market.methods"), (c) => c.methods],
    [
      pick("Arıza / 1000 hf|Failures / 1000 wk"),
      (c) => star(num(c.risk * 1000, 1), c.usable && c.risk === riskBest),
    ],
    [t("market.upkeep"), (c) => t(upkeepKey(c.risk)).split(" · ")[0]],
    [
      pick("Boştayken haftalık|Weekly when idle"),
      (c) => star(money(c.idle), c.usable && c.idle === idleBest),
    ],
    [
      t("ops.condition"),
      (c) =>
        c.condition === null
          ? star(pick("yeni|new"), conditionBest === 100)
          : star(c.condition + "/100", c.usable && c.condition === conditionBest),
    ],
    [
      pick("Cihaz puanı|Device score"),
      (c) => star(c.score + "/100", c.usable && c.score === scoreBest),
    ],
  );
  return (
    <>
      <h3 className="gm-eyebrow">
        {pick("Karşılaştır · aday ve elindekiler|Compare · candidate and owned")}
      </h3>
      <div className="gm-quick gm-compare-tools">
        <label className="gm-add-column">
          <span>{pick("+ Katalogdan ekle|+ Add from catalogue")}</span>
          <select
            value=""
            disabled={extras.length >= EXTRA_COLUMNS || choices.length === 0}
            onChange={(e) => {
              const i = Number(e.target.value);
              if (e.target.value !== "" && !extras.includes(i)) setAdded([...extras, i]);
            }}
          >
            <option value="">
              {extras.length >= EXTRA_COLUMNS
                ? pick("En çok iki katalog sütunu|Two catalogue columns at most")
                : pick("Cihaz seç|Choose a device")}
            </option>
            {choices.map((i) => (
              <option key={i} value={i}>
                {plain(names.model(i))}
              </option>
            ))}
          </select>
        </label>
      </div>
      {hidden.length > 0 && (
        <div className="gm-quick">
          {hidden.map((d) => (
            <button
              key={d}
              className="gm-chip-btn"
              onClick={() => hide(hidden.filter((h) => h !== d))}
            >
              + {plain(names.device(d))}
            </button>
          ))}
        </div>
      )}
      <div className="gm-table-wrap" tabIndex={0}>
        <table className="gm-compare">
          <caption className="gm-sr">
            {pick("Elindeki cihazlarla karşılaştır|Compare with your devices")}
          </caption>
          <thead>
            <tr>
              <td />
              {columns.map((c, n) => (
                <th scope="col" key={c.key} data-candidate={n === 0 || undefined}>
                  {c.name}
                  <small>{c.role}</small>
                  {c.remove && (
                    <button
                      className="gm-x"
                      aria-label={pick("Sütunu kaldır|Remove column") + " · " + c.name}
                      onClick={c.remove}
                    >
                      ×
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, cell]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {columns.map((c, n) => (
                  <td key={c.key} data-candidate={n === 0 || undefined}>
                    {cell(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Compare model={model} needs={researchNeeds(m.v)} topic={m.catalogue.topic} />
    </>
  );
}

/** "Teknik": the device score, its parts and every technical value. */
export function Technical({ model }: { model: number }) {
  return <DeviceProfile i={model} expanded />;
}
