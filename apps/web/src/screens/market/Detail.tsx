import { useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { names as fieldNames } from "../../../../../packages/content";
import { equipment } from "../../../../../packages/content/equipment";
import { instruments } from "../../../../../packages/content/instruments";
import { deviceField, deviceKind } from "../../../../../packages/engine";
import { rating } from "../../game/ratings";
import { useI18n } from "../../i18n";
import { useDeviceKind, useNames } from "../common";
import { fictionalModels } from "../Equipment";
import { FictionMark } from "../../features/chapters/FictionMark";
import { deviceParts } from "../Profiles";
import { plain } from "./display";
import { TABS, useMarket, type Tab } from "./model";
import { CompareTable, Suppliers, Technical } from "./Panels";
import { PurchaseBar } from "./Purchase";
import { Sprite } from "./parts";
import { Summary } from "./Summary";

const PURPOSE = [
  "Işıkla veya optik görüntülerle ölçüm alır.|Takes measurements using light or optical images.",
  "Elektriksel sinyalleri ölçer.|Measures electrical signals.",
  "Uzmanlık alanına özgü verileri toplar veya analiz eder.|Collects or analyses data for its specialist field.",
];

/** Hero copy: historical reference, description and fields of use. */
function Intro({ i }: { i: number }) {
  const { pick, lang } = useI18n();
  const e = equipment[i];
  const model = fictionalModels[i];
  const field = deviceField(i);
  const areas = e?.areas ?? (field ? [field] : []);
  const uses = model ? model.uses.map(pick) : e ? [e.tech] : [];
  return (
    <>
      <FictionMark device={i} />
      {model && (
        <p className="gm-muted">
          <strong>{model.name}</strong> · {pick("Kurgusal model|Fictional model")}
        </p>
      )}
      {e?.display && (
        <p className="gm-muted">
          <strong>{pick(e.display)}</strong> · <span className="mono">{e.year}</span>
        </p>
      )}
      {e && (
        <p className="gm-muted">
          {pick("Tarihsel referans|Historical reference")} ·{" "}
          {model?.reference ?? (lang === "tr" ? e.label : e.en)} · {e.maker} ·{" "}
          <span className="mono">{e.date}</span>
        </p>
      )}
      <p className="gm-desc" lang={e && !model ? "tr" : undefined}>
        {model
          ? pick(model.description)
          : (e?.detail ?? pick(instruments[i]?.use ?? PURPOSE[deviceKind(i)]))}
      </p>
      {(uses.length > 0 || areas.length > 0) && (
        <p className="gm-muted">
          <span className="gm-sr">{pick("Kullanım alanları|Applications")}: </span>
          {[...uses, ...areas.map((a) => pick(fieldNames[a]))].join(" · ")}
        </p>
      )}
    </>
  );
}

function Tabs({ model }: { model: number }) {
  const m = useMarket();
  const { pick } = useI18n();
  const refs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const keys = Object.keys(TABS) as Tab[];
  const label = (key: Tab) =>
    pick(TABS[key]) +
    (key === "suppliers" ? " · " + m.purchases.length : "") +
    (key === "technical" ? " · " + rating(deviceParts(model, m.v)) + "/100" : "");
  const move = (e: React.KeyboardEvent, key: Tab) => {
    const n = keys.indexOf(key);
    const next =
      e.key === "ArrowRight"
        ? keys[(n + 1) % keys.length]
        : e.key === "ArrowLeft"
          ? keys[(n + keys.length - 1) % keys.length]
          : e.key === "Home"
            ? keys[0]
            : e.key === "End"
              ? keys[keys.length - 1]
              : undefined;
    if (!next) return;
    e.preventDefault();
    m.setTab(next);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" className="gm-tabs" aria-label={pick("Cihaz bilgileri|Device information")}>
      {keys.map((key) => (
        <button
          key={key}
          ref={(el) => {
            refs.current[key] = el;
          }}
          role="tab"
          id={"gm-tab-" + key}
          aria-selected={m.tab === key}
          aria-controls="gm-tabpanel"
          tabIndex={m.tab === key ? 0 : -1}
          onClick={() => m.setTab(key)}
          onKeyDown={(e) => move(e, key)}
        >
          {label(key)}
        </button>
      ))}
    </div>
  );
}

/** Right column (desktop) or detail page (phone) for the selected device. */
export function Detail({
  heading,
  back,
  options,
}: {
  heading?: React.Ref<HTMLHeadingElement>;
  back: () => void;
  options: () => void;
}) {
  const m = useMarket();
  const { pick, money } = useI18n();
  const names = useNames();
  const kinds = useDeviceKind();
  const model = m.model;
  if (model === undefined) return <section className="gm-detail" />;
  const name = plain(names.model(model));
  return (
    <section className="gm-detail" aria-label={pick("Seçili cihaz|Selected device") + ": " + name}>
      <div className="gm-mhead">
        <button className="gm-back" onClick={back} aria-label={pick("Kataloğa dön|Back to catalogue")}>
          <ArrowLeft size={18} aria-hidden />
        </button>
        <b>{name}</b>
        <span className="mono">
          {money(m.lab.cash)} · ≈{m.cashWeeks ?? "∞"} {pick("hf|wk")}
        </span>
      </div>
      <div className="gm-scrollable">
        <div className="gm-hero">
          <Sprite
            model={model}
            scale={3}
            className="gm-hero-art"
            label={pick("{device} oyun çizimi|In-game illustration of {device}").replace(
              "{device}",
              name,
            )}
          />
          <div className="gm-hero-copy">
            <div className="gm-tags">
              <span className="gm-chip gm-chip-blue">{kinds.label(model)}</span>
              <span className="gm-chip gm-chip-sand">
                {pick("Bende|Owned")} {m.owned(model)}
              </span>
            </div>
            <h2 ref={heading} tabIndex={-1}>
              {name}
            </h2>
            <Intro i={model} />
          </div>
        </div>
        <Tabs model={model} />
        <div
          className="gm-panel"
          role="tabpanel"
          id="gm-tabpanel"
          aria-labelledby={"gm-tab-" + m.tab}
          tabIndex={0}
          key={model + "-" + m.tab}
        >
          {m.tab === "summary" && <Summary model={model} />}
          {m.tab === "suppliers" && <Suppliers model={model} />}
          {m.tab === "compare" && <CompareTable model={model} />}
          {m.tab === "technical" && <Technical model={model} />}
        </div>
      </div>
      <PurchaseBar options={options} />
    </section>
  );
}
