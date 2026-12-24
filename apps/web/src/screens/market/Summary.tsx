import { b } from "../../../../../packages/content";
import {
  breakRate,
  deviceSigma,
  emission,
  topicField,
} from "../../../../../packages/engine";
import { installedSigma } from "../../game/comparison";
import {ageFactor,capacity,yearAt,deviceYear,requirement,currentFor,prepIndex} from "../../../../../packages/engine";
import { fitReason, proposalFitReason } from "../../game/fitReason";
import { questionsOf } from "../../game/selectors";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { useDeviceKind, useNames } from "../common";
import { plain, projectId } from "./display";
import { useFitText } from "./fitText";
import { useMarket } from "./model";
import { FictionMark } from "../../features/chapters/FictionMark";

const PROPOSALS_SHOWN = 6;
const W = 440;
const PAD = 22;
const LABEL_GAP = 64;

/** Breakdown band of a weekly failure rate, relative to the game's base rate. */
export function upkeepKey(rate: number) {
  return rate > b.breakRate * 1.15
    ? "market.upkeepHigh"
    : rate < b.breakRate * 0.85
      ? "market.upkeepLow"
      : "market.upkeepMid";
}

function SigmaScale({ model }: { model: number }) {
  const m = useMarket();
  const { pick, num } = useI18n();
  const names = useNames();
  const sigma = deviceSigma(m.lab, model);
  const owned = m.lab.devices.map((z, d) => ({
    d,
    name: plain(names.model(z.model)).split(" ")[0],
    full: plain(names.device(d)),
    value: installedSigma(m.v, d),
    broken: Boolean(z.broken),
  }));
  const values = [sigma, ...owned.map((o) => o.value)];
  const span = Math.max(...values) - Math.min(...values);
  const step = span > 0.45 ? 0.2 : 0.1;
  const lo = Math.max(0, Math.floor((Math.min(...values) - 0.05) / step) * step);
  let hi = Math.ceil((Math.max(...values) + 0.05) / step) * step;
  if (hi - lo < 3 * step) hi = lo + 3 * step;
  const x = (s: number) => PAD + ((s - lo) / (hi - lo)) * (W - 2 * PAD);
  const ticks: number[] = [];
  for (let s = lo; s <= hi + 1e-9; s += step) ticks.push(s);
  const marks = [
    { key: "new", x: x(sigma), name: plain(names.model(model)), own: false },
    ...owned.map((o) => ({ key: "d" + o.d, x: x(o.value), name: o.name, own: true })),
  ].sort((a, c) => a.x - c.x);
  let last = -Infinity;
  let row = 0;
  const placed = marks.map((mk) => {
    row = mk.x - last < LABEL_GAP ? 1 - row : 0;
    last = mk.x;
    return { ...mk, y: row ? 24 : 12 };
  });
  const usable = owned.filter((o) => !o.broken).map((o) => o.value);
  const best = usable.length ? Math.min(...usable) : undefined;
  const label =
    pick("Ölçüm saçılımı|Measurement scatter") +
    ": " +
    plain(names.model(model)) +
    " σ " +
    num(sigma, 2) +
    owned.map((o) => "; " + o.full + " σ " + num(o.value, 2)).join("") +
    ". " +
    pick(
      "Düşük değer daha tutarlı ölçüm demektir.|Lower values mean more consistent readings.",
    );
  const versus =
    best === undefined
      ? pick(
          "Daha düşük σ, daha tutarlı ölçüm sağlar.|Lower σ gives more consistent readings.",
        )
      : sigma < best
        ? pick(
            "Elindeki en iyi cihazdan daha tutarlı ölçer.|Reads more consistently than your best device.",
          )
        : sigma > best
          ? pick(
              "Elindeki en iyi cihazdan daha dağınık ölçer.|Reads with more scatter than your best device.",
            )
          : pick(
              "Elindeki en iyi cihazla aynı tutarlılıkta ölçer.|Reads as consistently as your best device.",
            );
  return (
    <div className="gm-box gm-scale">
      <div className="gm-box-head">
        <h3>{pick("Ölçüm saçılımı|Measurement scatter")}</h3>
        <span className="mono">σ {num(sigma, 2)}</span>
      </div>
      <svg viewBox={`0 0 ${W} 76`} role="img" aria-label={label}>
        <path d={`M${PAD} 40H${W - PAD}`} className="gm-axis" />
        {ticks.map((s) => (
          <g key={s.toFixed(2)}>
            <path d={`M${x(s)} 36v8`} className="gm-axis" />
            <text x={x(s)} y={58} textAnchor="middle" className="gm-tick">
              {num(s, 1)}
            </text>
          </g>
        ))}
        {placed.map((mk) => (
          <g key={mk.key}>
            {mk.own ? (
              <circle cx={mk.x} cy={40} r={6} className="gm-owned-mark" />
            ) : (
              <path d={`M${mk.x} 32l7 8-7 8-7-8z`} className="gm-new-mark" />
            )}
            <text
              x={mk.x}
              y={mk.y}
              textAnchor="middle"
              className={mk.own ? "gm-mark-label" : "gm-mark-label gm-new-label"}
            >
              {mk.name}
            </text>
          </g>
        ))}
        <text x={PAD} y={73} className="gm-tick">
          {pick("daha tutarlı|more consistent")}
        </text>
        <text x={W - PAD} y={73} textAnchor="end" className="gm-tick">
          {pick("daha dağınık|more scatter")}
        </text>
      </svg>
      <p className="gm-muted">
        {versus}
        {m.inUse.length > 0 &&
          m.fits.length === 0 &&
          " " +
            pick(
              "Hiçbir açık araştırmanda kullanılamaz.|It fits none of your active research.",
            )}
      </p>
    </div>
  );
}

function Tiles({ model }: { model: number }) {
  const m = useMarket();
  const { t, pick, num, money } = useI18n();
  const kinds = useDeviceKind();
  const failure = breakRate(m.lab, model, m.v.t + 1) * (m.lab.technology?ageFactor({model},yearAt(m.v.t+1)):1);
  const [upkeepHead, upkeepNote] = t(upkeepKey(failure)).split(" · ");
  const band =
    failure > b.breakRate * 1.15
      ? pick("Sık|Frequent")
      : failure < b.breakRate * 0.85
        ? pick("Seyrek|Rare")
        : pick("Ara sıra|Occasional");
  const tiles = [
    {
      label: pick("Arıza|Breakdowns"),
      value: band,
      note: num(failure * 1000, 1) + " / 1000 " + pick("çalışma hf|working wk"),
    },
    {
      label: t("market.upkeep"),
      value: upkeepHead.charAt(0).toLocaleUpperCase() + upkeepHead.slice(1),
      note: upkeepNote ?? "",
    },
    { label: pick("Yöntem|Method"), value: kinds.methods(model), note: m.lab.technology?pick("Nesil|Generation")+" "+deviceYear(model)+" · "+pick("Kapasite|Capacity")+" "+capacity({model}):"" },
    {
      label: pick("Boştayken|When idle"),
      value: money(m.idle),
      note: pick("haftalık gider|weekly cost"),
    },
  ];
  return (
    <dl className="gm-tiles">
      {tiles.map((tile) => (
        <div key={tile.label}>
          <dt>{tile.label}</dt>
          <dd>
            <b>{tile.value}</b>
            {tile.note && <small>{tile.note}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Fit({ model }: { model: number }) {
  const m = useMarket();
  const { t, pick } = useI18n();
  const names = useNames();
  const questions = questionsOf(m.v);
  const reasonText = useFitText();
  const fieldOfTopic = (q: number) => topicField(m.v.science, q);
  const started = new Set(m.lab.projects.map((p) => p.q));
  const checked=(q:number,r:ReturnType<typeof fitReason>):ReturnType<typeof fitReason>=>{
    const year=requirement(m.lab,q)?.minimum??0;
    if(!r.fits)return r;
    if(deviceYear(model)<year)return {fits:false,code:"generation",year};
    if(!currentFor(m.lab,q,{model}))return {fits:false,code:"performance"};
    if(requirement(m.lab,q)?.access==="multi"&&prepIndex(m.lab,q)<0)return {fits:false,code:"prep"};
    return r;
  };
  const proposals = m.v.available
    .filter((q) => !started.has(q))
    .map((q) => ({
      q,
      reason: checked(q,proposalFitReason(model, questions[q].mode, fieldOfTopic(q), q)),
    }))
    .sort((a, c) => Number(c.reason.fits) - Number(a.reason.fits));
  const rows = [
    ...m.inUse.map(({ p, index }) => ({
      key: "p" + p.q,
      chip: pick("Aktif|Active") + " · " + projectId(index),
      active: true,
      q: p.q,
      to: "/research/" + p.q,
      reason: checked(p.q,fitReason(model, questions[p.q].mode, fieldOfTopic(p.q), p.m === 1 ? 1 : 0, p.q)),
    })),
    ...proposals.slice(0, PROPOSALS_SHOWN).map(({ q, reason }) => ({
      key: "q" + q,
      chip: pick("Teklif|Proposal"),
      active: false,
      q,
      to: "/research/new/" + q,
      reason,
    })),
  ];
  const zone = emission(model);
  return (
    <>
      {zone && (
        <p className="gm-muted">
          {t("lab.zoneKey")} · {t(`effect.${zone}`)}
        </p>
      )}
      <h3 className="gm-eyebrow">
        {pick("Açık araştırmalarla uyum|Fit with open research")}
      </h3>
      {rows.length === 0 ? (
        <p className="gm-muted">
          {pick(
            "Açık araştırma ya da teklif yok.|No active research or proposals.",
          )}
        </p>
      ) : (
        <ul className="gm-fit">
          {rows.map((r) => (
            <li key={r.key}>
              <span
                className={"gm-chip " + (r.active ? "gm-chip-blue" : "gm-chip-sand")}
              >
                {r.chip}
              </span>
              <span>
                <Link to={r.to}>{names.topic(r.q)}</Link> <FictionMark q={r.q} />
                <small>{reasonText(r.reason, fieldOfTopic(r.q))}</small>
              </span>
              <b className={r.reason.fits ? "gm-good" : "gm-bad"}>
                {r.reason.fits ? pick("Uyar|Fits") : pick("Uymaz|No fit")}
              </b>
            </li>
          ))}
        </ul>
      )}
      {proposals.length > PROPOSALS_SHOWN && (
        <p className="gm-muted">
          +{proposals.length - PROPOSALS_SHOWN}{" "}
          {pick("teklif daha|more proposals")} ·{" "}
          <Link to="/research/proposals">{pick("Teklifler|Proposals")} →</Link>
        </p>
      )}
    </>
  );
}

/** "Özet" tab: σ scale against owned devices, four tiles and research fit. */
export function Summary({ model }: { model: number }) {
  const m = useMarket();
  const { pick } = useI18n();
  const names = useNames();
  const topic = m.catalogue.topic;
  return (
    <>
      {topic !== undefined && (
        <p className="gm-fit-topic">
          {pick("Seçilen konuya uygun|Fits the selected topic")} ·{" "}
          {names.topic(topic)}
        </p>
      )}
      <h3 className="gm-eyebrow">
        {pick("Laboratuvarına ne katar|What it adds to your lab")}
      </h3>
      <SigmaScale model={model} />
      <Tiles model={model} />
      <Fit model={model} />
    </>
  );
}
