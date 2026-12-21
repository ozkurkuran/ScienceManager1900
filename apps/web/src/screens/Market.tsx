import { deviceAreas } from "../../../../packages/engine/edition";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, Boxes, SearchX } from "lucide-react";
import { b, disciplines } from "../../../../packages/content";
import { equipment } from "../../../../packages/content/equipment";
import {
  active,
  breakRate,
  burn,
  condition,
  deviceCost,
  deviceField,
  deviceSigma,
  deviceYear,
  emission,
  grid,
  idleSurcharge,
  quote,
  resaleValue,
  serviceFee,
  suppliersIn,
  vendorNames,
  yearAt,
} from "../../../../packages/engine";
import { useInterface, useRisk } from "../components/Interface";
import { type ClientCommand, useView } from "../game/client";
import {
  installedRisk,
  installedSigma,
  matches,
  placement,
  researchNeeds,
} from "../game/comparison";
import { runway, spriteStates } from "../game/selectors";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { Instrument } from "../ui/grafik/Collection";
import { Compare } from "./Comparison";
import { DeviceChip, useDeviceKind, useNames } from "./common";
import { Directory, EquipmentIntro, useMarketCatalogue } from "./Equipment";
import { DeviceProfile } from "./Profiles";
import { illustrations } from "./market/art";
import { GrafikMarket } from "./market/GrafikMarket";
import { usedSource } from "./market/model";
import "./Market.css";

const tabs = {
  summary: "Özet|Overview",
  suppliers: "Tedarikçiler|Suppliers",
  compare: "Karşılaştır|Compare",
  technical: "Teknik|Specifications",
};
type Tab = keyof typeof tabs;
const quickFilters = {
  projects: "Açık araştırmama uyan|Fits my active research",
  cash: "Kasama uyan|Within budget",
  new: "Bende olmayan|Not owned",
};
type Quick = keyof typeof quickFilters;

type Offer = {
  key: string;
  name: string;
  price: number;
  description?: string;
  action?: ClientCommand;
  delivery?: number;
};

function Art({
  model,
  slot,
  label,
  scale = 2,
}: {
  model: number;
  slot?: number;
  label?: string;
  scale?: number;
}) {
  const { view } = useView();
  const art = illustrations[model];
  return (
    <span className="market-art" aria-hidden={label ? undefined : true}>
      {art ? (
        <img src={art} alt={label ?? ""} />
      ) : (
        <Instrument
          model={model}
          state={slot === undefined ? undefined : spriteStates(view)[slot]}
          maxScale={scale}
          label={label}
          inline
        />
      )}
    </span>
  );
}

const projectId = (index: number) => "R-" + String(index + 1).padStart(2, "0");

function OwnedDevices({
  disabled,
  free,
  heading,
}: {
  disabled: boolean;
  free: number;
  heading?: React.Ref<HTMLHeadingElement>;
}) {
  const { view: v, acts, send } = useView();
  const { t, pick, money, num } = useI18n();
  const names = useNames();
  const kinds = useDeviceKind();
  const extra = idleSurcharge(v.lab, "device");
  const [expanded, expand] = useState<number | null>(null);
  return (
    <>
      <div className="market-heading">
        <h2 ref={heading} tabIndex={-1}>
          {pick("Cihazlarım|My devices")} · {v.lab.devices.length}
        </h2>
        <small>
          {pick("Boş yer|Free slots")} {free}
        </small>
      </div>
      <div className="market-stock">
        {v.lab.devices.map((z, d) => {
          const p = v.lab.projects.findIndex((p) => active(p) && p.d === d);
          const status = z.broken ? 0 : condition(z);
          const service = acts.find(
            (a) => a.d === d && a.type === (z.broken ? "repair" : "calibrate"),
          );
          const sale = acts.find((a) => a.d === d && a.type === "sell");
          const assignments = acts.filter(
            (a) =>
              a.type === "retool" && a.d === d && a.q !== v.lab.projects[p]?.q,
          );
          const starts = acts.filter((a) => a.type === "open" && a.d === d);
          return (
            <article key={d} className="market-unit">
              <button
                type="button"
                className="market-unit-head"
                aria-expanded={expanded === d}
                onClick={() => expand(expanded === d ? null : d)}
              >
                <Art model={z.model} slot={d} scale={1} />
                <span>
                  <strong>{names.device(d)}</strong>
                  <small>
                    {kinds.label(z.model)} · σ {num(installedSigma(v, d), 2)}
                  </small>
                  <meter
                    min={0}
                    max={100}
                    value={status}
                    aria-label={t("ops.condition")}
                  />
                  <small>
                    {t("ops.condition")} {status}/100
                  </small>
                </span>
              </button>
              <div className="market-unit-state">
                <DeviceChip d={d} />
                {p >= 0 ? (
                  <Link to={"/research/" + v.lab.projects[p].q}>
                    {projectId(p)} · {names.topic(v.lab.projects[p].q)}
                  </Link>
                ) : (
                  extra > 0 && (
                    <small>
                      {pick("Boşta haftalık gider|Weekly idle cost")} ·{" "}
                      {money(extra)}
                    </small>
                  )
                )}
              </div>
              {expanded === d && (
                <div className="market-unit-actions">
                  <button
                    className="btn btn-sm"
                    disabled={disabled || !service}
                    onClick={() => service && send(service)}
                  >
                    {t(z.broken ? "device.repair" : "device.calibrate")} ·{" "}
                    {money(serviceFee(z, v.t))}
                  </button>
                  <Link className="btn btn-sm" to="/devices/workshop">
                    {t("nav.workshop")}
                  </Link>
                  <button
                    className="btn btn-sm"
                    disabled={disabled || !sale}
                    onClick={() => {
                      if (sale) {
                        expand(null);
                        send(sale);
                      }
                    }}
                  >
                    {t("device.sell")} ·{" "}
                    {money(resaleValue(v.lab, d, v.t, v.papers))}
                  </button>
                  {assignments.length > 0 && (
                    <select
                      aria-label={pick("Projeye ata|Assign to project")}
                      value=""
                      disabled={disabled}
                      onChange={(e) => {
                        if (e.target.value)
                          send(assignments[Number(e.target.value)]);
                      }}
                    >
                      <option value="">
                        {pick("Projeye ata|Assign to project")}
                      </option>
                      {assignments.map((a, i) => (
                        <option key={a.q + "-" + a.m} value={i}>
                          {names.topic(a.q!)} · {names.method(a.q!, a.m!)}
                        </option>
                      ))}
                    </select>
                  )}
                  {starts.length > 0 && (
                    <Link
                      className="btn btn-sm"
                      to={"/research/new/" + starts[0].q}
                    >
                      {pick("Yeni araştırma|New research")}
                    </Link>
                  )}
                </div>
              )}
            </article>
          );
        })}
        <Link to="/labs">{t("nav.labs")} →</Link>
      </div>
    </>
  );
}

function FundsChange({
  offer,
  before,
  weekly,
}: {
  offer: Offer;
  before: number | null;
  weekly: number;
}) {
  const { view: v } = useView();
  const { t, money } = useI18n();
  return (
    <dl className="market-funds">
      <div>
        <dt>{t("stat.cash")}</dt>
        <dd>
          {money(v.lab.cash)} → {money(v.lab.cash - offer.price)}
        </dd>
      </div>
      <div>
        <dt>{t("stat.runway")}</dt>
        <dd>
          {runwayLabel(t, before)} →{" "}
          {runwayLabel(t, runway(v.lab.cash - offer.price, weekly))}
        </dd>
      </div>
    </dl>
  );
}

function runwayLabel(t: ReturnType<typeof useI18n>["t"], weeks: number | null) {
  return weeks === null ? "∞" : t("common.weeksShort", { n: weeks });
}

function ConfirmPurchase({
  name,
  offer,
  cashWeeks,
  weekly,
  compatible,
  disabled,
  close,
}: {
  name: string;
  offer: Offer;
  cashWeeks: number | null;
  weekly: number;
  compatible: boolean;
  disabled: boolean;
  close: () => void;
}) {
  const { t, pick, money } = useI18n();
  const { send } = useView();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="market-dialog"
      aria-labelledby="market-confirm-title"
      onCancel={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!disabled && offer.action) {
            send(offer.action);
            close();
          }
        }}
      >
        <h2 id="market-confirm-title">
          {pick("Alımı onayla|Confirm purchase")}
        </h2>
        <p>
          <strong>{name}</strong> · {offer.name} · {money(offer.price)}
        </p>
        <FundsChange offer={offer} before={cashWeeks} weekly={weekly} />
        {offer.description && <p>{offer.description}</p>}
        {!compatible && (
          <p className="market-warning">
            {pick(
              "Bu cihaz açık araştırmalarına uymuyor.|This device fits none of your active projects.",
            )}
          </p>
        )}
        <div className="market-confirm-buttons">
          <button type="button" className="btn" autoFocus onClick={close}>
            {t("common.cancel")}
          </button>
          <button
            className="btn btn-primary"
            disabled={disabled || !offer.action}
          >
            {pick("Onayla|Confirm")}
          </button>
        </div>
      </form>
    </dialog>
  );
}

/** Grafik mode draws its own market; Metin keeps the original screen. */
export function Market() {
  const { mode } = useInterface();
  return mode === "graphic" ? <GrafikMarket /> : <TextMarket />;
}

function TextMarket() {
  const g = useView();
  const { view: v, acts } = g;
  const { t, pick, money, num, day } = useI18n();
  const risk = useRisk();
  const names = useNames();
  const kinds = useDeviceKind();
  const [quick, setQuick] = useState<Quick[]>([]);
  const [selection, select] = useState<number>();
  const [tab, setTab] = useState<Tab>("summary");
  const [page, setPage] = useState<
    "catalogue" | "details" | "offers" | "owned"
  >("catalogue");
  const [offerKey, setOffer] = useState("stock");
  const [confirmation, confirm] = useState<{ model: number; key: string }>();
  const [limit, setLimit] = useState(18);
  const title = useRef<HTMLHeadingElement>(null);
  const mobileBack = useRef<HTMLButtonElement>(null);
  const navigateFocus = useRef(false);
  const time = v.t;
  const lab = v.lab;
  const year = yearAt(time);
  const price = (model: number) => deviceCost(model, lab, year);
  const owned = (model: number) =>
    lab.devices.filter((z) => z.model === model).length;
  const inUse = lab.projects.flatMap((p, index) =>
    active(p) ? [{ p, index }] : [],
  );
  const compatible = (model: number) =>
    inUse.filter(({ p }) => matches(v, model, p.q, p.m));
  const weekly = burn(lab);
  const idle = idleSurcharge(lab, "device");
  const cashWeeks = runway(lab.cash, weekly);
  const free = Math.max(
    0,
    grid(lab) ** 2 - lab.devices.length - Number(Boolean(lab.council?.orders)),
  );
  const disabled = g.isBusy || v.over || g.isReady;
  const catalogue = useMarketCatalogue(
    (model) =>
      (!quick.includes("projects") || compatible(model).length > 0) &&
      (!quick.includes("cash") || price(model) <= lab.cash) &&
      (!quick.includes("new") || owned(model) === 0),
  );
  const model =
    selection !== undefined && catalogue.result.includes(selection)
      ? selection
      : catalogue.result[0];
  const visiblePage =
    model === undefined && page !== "owned" ? "catalogue" : page;
  const fitsProjects = model === undefined ? [] : compatible(model);
  const outside =
    model !== undefined &&
    deviceField(model) !== "" &&
    v.departments &&
    !v.departments.some((d) =>
      deviceAreas(model).includes(
        disciplines[d],
      ),
    );
  const pending = lab.council?.orders;
  const supplierOffers: Offer[] =
    model === undefined || outside || pending || v.edition !== 2
      ? []
      : vendorNames.map((name, d) => {
          const terms = quote(lab, time, model, d);
          return {
            key: "vendor-" + d,
            name: terms.supplier??pick(name),
            price: terms.price,
            action: acts.find(
              (a) => a.type === "orderDevice" && a.i === model && a.d === d,
            ),
            delivery: time + terms.weeks,
            description: [
              day(time + terms.weeks),
              terms.warranty + " " + pick("hafta garanti|weeks of warranty"),
              terms.service + " " + pick("ücretsiz bakım|free services"),
              ...(terms.restricted
                ? [
                    pick(
                      "İhracat kısıtlaması teslimatı sekiz hafta geciktiriyor.|Export restrictions add eight weeks to delivery.",
                    ),
                  ]
                : []),
            ].join(" · "),
          };
        });
  const usedAll = v.usedOffers.map((o) => ({
    model: o.model,
    offer: usedSource(o, acts, pick, money) as Offer,
  }));
  const usedHere =
    model === undefined || outside
      ? []
      : usedAll.filter((x) => x.model === model).map((x) => x.offer);
  const immediate: Offer[] =
    model === undefined
      ? []
      : [
          {
            key: "stock",
            name: t("market.buy"),
            price: price(model),
            action: acts.find((a) => a.type === "buy" && a.i === model),
          },
          ...usedHere,
          {
            key: "prototype",
            name: pick("Atölyede prototip|Workshop prototype"),
            price: Math.floor(price(model) * b.prototypeCost),
            action: acts.find((a) => a.type === "prototype" && a.i === model),
            description:
              pick("Arızalı teslim riski|Delivery fault risk") +
              " " +
              risk(b.prototypeRisk, 0) +
              " · " +
              t("device.repair") +
              " " +
              money(serviceFee({ broken: true }, time)),
          },
        ];
  const offers = [...immediate, ...supplierOffers];
  const selectedOffer = offers.find((offer) => offer.key === offerKey);
  const buying =
    (confirmation?.model === model
      ? offers.find((offer) => offer.key === confirmation?.key)
      : undefined) ??
    usedAll.find(
      (x) => x.model === confirmation?.model && x.offer.key === confirmation?.key,
    )?.offer;
  const after = (cost: number, delayed = false) =>
    runway(lab.cash - cost, weekly + (delayed ? 0 : idle));
  const tone = (weeks: number | null) =>
    weeks === null || weeks >= 8 ? "good" : weeks >= 3 ? "caution" : "low";
  const impact = (cost: number, delayed = false) =>
    lab.cash < cost ? (
      <span className="market-low">
        {pick("Kasa yetmez|Insufficient cash")}
      </span>
    ) : (
      <span className={"mono market-" + tone(after(cost, delayed))}>
        {cashWeeks ?? "∞"} → {runwayLabel(t, after(cost, delayed))}
      </span>
    );
  const lowCash =
    immediate[0] &&
    lab.cash >= immediate[0].price &&
    tone(after(immediate[0].price)) === "low";

  function go(next: typeof page) {
    navigateFocus.current = true;
    setPage(next);
  }
  useLayoutEffect(() => {
    if (!navigateFocus.current) return;
    navigateFocus.current = false;
    // On desktop catalogue selection leaves focus on the selected card.
    const heading = title.current;
    if (
      !heading ||
      (page === "details" && !mobileBack.current?.getClientRects().length)
    )
      return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "nearest" });
  }, [page]);

  function requestPurchase(key: string) {
    if (model !== undefined) confirm({ model, key });
  }

  const offersList = (items: Offer[]) =>
    items.map((offer) => (
      <button
        key={offer.key}
        className="market-offer"
        disabled={disabled || !offer.action}
        onClick={() => requestPurchase(offer.key)}
      >
        <span>
          <strong>{offer.name}</strong>
          {offer.description && <small>{offer.description}</small>}
        </span>
        <span>
          <b className="mono">{money(offer.price)}</b>
          {impact(offer.price, offer.delivery !== undefined)}
        </span>
      </button>
    ));

  return (
    <div className="market-page" data-view={visiblePage}>
      <nav className="market-nav" aria-label={t("nav.market")}>
        <button
          className="btn"
          aria-pressed={visiblePage !== "owned"}
          onClick={() => go("catalogue")}
        >
          {t("nav.market")}
        </button>
        <button
          className="btn market-nav-owned"
          aria-pressed={page === "owned"}
          onClick={() => go("owned")}
        >
          <Boxes size={16} aria-hidden /> {pick("Cihazlarım|My devices")}
        </button>
        <Link className="btn market-nav-desktop" to="/devices/workshop">
          {t("nav.workshop")}
        </Link>
        <Link className="btn market-nav-desktop" to="/labs">
          {t("lab.inventory")}
        </Link>
        <Link className="btn market-nav-desktop" to="/campus">
          {t("nav.campus")}
        </Link>
      </nav>
      <div className="market-workspace">
        <aside
          className="market-owned"
          aria-label={pick("Cihazlarım|My devices")}
        >
          <OwnedDevices
            disabled={disabled}
            free={free}
            heading={page === "owned" ? title : undefined}
          />
          <div className="market-cash-note">
            <b>
              {t("stat.cash")} {money(lab.cash)} · {runwayLabel(t, cashWeeks)}
            </b>
            <small>
              {pick(
                "Fiyatın yanındaki ok, alımdan sonra nakdin kaç hafta yeteceğini gösterir.|The arrow next to the price shows how many weeks cash will last after purchase.",
              )}
            </small>
          </div>
        </aside>
        <section
          className="market-catalogue"
          aria-label={pick("Katalog|Catalogue")}
        >
          <div className="market-heading">
            <h1
              ref={visiblePage === "catalogue" ? title : undefined}
              tabIndex={-1}
            >
              {pick("Bilimsel aletler|Scientific instruments")}
            </h1>
            <span className="mono" aria-live="polite">
              {catalogue.result.length} / {catalogue.total}{" "}
              {pick("cihaz|devices")}
            </span>
          </div>
          {catalogue.filters}
          <div className="market-quick">
            {(Object.keys(quickFilters) as Quick[]).map((key) => (
              <button
                key={key}
                className="btn btn-sm"
                aria-pressed={quick.includes(key)}
                onClick={() => {
                  setQuick(
                    quick.includes(key)
                      ? quick.filter((item) => item !== key)
                      : [...quick, key],
                  );
                  setLimit(18);
                }}
              >
                {pick(quickFilters[key])}
              </button>
            ))}
            {(catalogue.filtered || quick.length > 0) && (
              <button
                className="btn btn-sm"
                onClick={() => {
                  catalogue.clear();
                  setQuick([]);
                  select(undefined);
                  setLimit(18);
                }}
              >
                {pick("Temizle|Clear")}
              </button>
            )}
          </div>
          <div className="market-scroll market-results">
            {usedAll.length > 0 && (
              <section
                className="market-used"
                aria-labelledby="market-used-title"
              >
                <h2 id="market-used-title">
                  {pick("İkinci el teklifleri|Second-hand offers")}
                </h2>
                <p className="hint">
                  {pick(
                    "Bir satıcı her mevsim birkaç kullanılmış cihaz sunar. Yıpranmış gelirler ve garantileri yoktur.|Each season a dealer offers a few used devices. They arrive worn and carry no warranty.",
                  )}
                </p>
                {usedAll.map(({ model: i, offer }) => (
                  <button
                    key={offer.key}
                    className="market-offer"
                    disabled={disabled || !offer.action}
                    onClick={() => confirm({ model: i, key: offer.key })}
                  >
                    <span>
                      <strong>
                        {names.model(i)} · {offer.name}
                      </strong>
                      <small>{offer.description}</small>
                    </span>
                    <span>
                      <b className="mono">{money(offer.price)}</b>
                      {impact(offer.price)}
                    </span>
                  </button>
                ))}
              </section>
            )}
            {catalogue.outside && (
              <p className="hint">
                {pick(
                  "Bu dal kurumunuzda açık değil.|This discipline is not open at your institute.",
                )}
              </p>
            )}
            <div className="market-grid">
              {catalogue.result.slice(0, limit).map((i) => {
                const projects = compatible(i);
                const count = owned(i);
                const used = usedAll.some((x) => x.model === i);
                return (
                  <button
                    key={i}
                    className="market-card"
                    aria-pressed={model === i}
                    onClick={() => {
                      select(i);
                      setTab("summary");
                      setOffer("stock");
                      go("details");
                    }}
                  >
                    <Art model={i} />
                    {(projects.length > 0 || count > 0 || used) && (
                      <span className="market-badges">
                        {projects.length > 0 && (
                          <span>
                            {projects
                              .map(({ index }) => projectId(index))
                              .join(", ")}{" "}
                            {pick("ile uyumlu|compatible")}
                          </span>
                        )}
                        {count > 0 && (
                          <span>
                            {pick("Bende|Owned")} {count}
                          </span>
                        )}
                        {used && <span>{pick("İkinci el|Second-hand")}</span>}
                      </span>
                    )}
                    <span className="market-card-copy">
                      <strong>{names.model(i)}</strong>
                      <small>
                        {kinds.label(i)} · {deviceYear(i)} · σ{" "}
                        {num(deviceSigma(lab, i), 2)}
                      </small>
                      <span>
                        <b className="mono">{money(price(i))}</b>
                        {impact(price(i))}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {catalogue.result.length === 0 && (
              <p className="market-empty">
                <SearchX size={20} />{" "}
                {pick(
                  "Bu dönemde seçiminize uygun cihaz yok.|No matching devices in this period.",
                )}
              </p>
            )}
            {limit < catalogue.result.length && (
              <button className="btn" onClick={() => setLimit(limit + 18)}>
                {pick("Daha fazla cihaz|More devices")} ·{" "}
                {catalogue.result.length - limit}
              </button>
            )}
            <Directory year={v.edition === 2 ? year : 2026} />
          </div>
        </section>
        <section
          className="market-detail"
          aria-label={pick("Cihaz ayrıntıları|Device details")}
        >
          {model !== undefined && (
            <>
              <div className="market-detail-screen">
                <button
                  ref={page === "details" ? mobileBack : undefined}
                  className="btn market-back"
                  onClick={() => go("catalogue")}
                >
                  <ArrowLeft size={16} /> {pick("Katalog|Catalogue")}
                </button>
                <div className="market-hero">
                  <Art
                    model={model}
                    scale={3}
                    label={pick(
                      "{device} oyun çizimi|In-game illustration of {device}",
                    ).replace("{device}", names.model(model))}
                  />
                  <div>
                    <div className="market-tags">
                      <span>{kinds.label(model)}</span>
                      <span>
                        {pick("Bende|Owned")} {owned(model)}
                      </span>
                    </div>
                    <h2
                      ref={page === "details" ? title : undefined}
                      tabIndex={-1}
                    >
                      {names.model(model)}
                    </h2>
                    <EquipmentIntro i={model} />
                  </div>
                </div>
                <nav
                  className="market-tabs"
                  aria-label={pick("Cihaz bilgileri|Device information")}
                >
                  {(Object.keys(tabs) as Tab[]).map((key) => (
                    <button
                      key={key}
                      className="btn"
                      aria-pressed={tab === key}
                      onClick={() => setTab(key)}
                    >
                      {pick(tabs[key])}
                    </button>
                  ))}
                </nav>
                <div
                  className="market-scroll market-panel"
                  key={model + "-" + tab}
                >
                  {tab === "summary" && (
                    <MarketSummary
                      model={model}
                      topic={catalogue.topic}
                      projects={fitsProjects}
                    />
                  )}
                  {tab === "suppliers" && (
                    <>
                      {outside && (
                        <p>
                          {pick(
                            "Kurumunuzda bu cihazı kullanabilecek bir dal yok.|None of your departments can use this device.",
                          )}
                        </p>
                      )}
                      {v.edition === 2 && (
                        <p>{t("market.suppliers", { n: suppliersIn(year) })}</p>
                      )}
                      {pending && (
                        <p>
                          {names.model(pending.model)} ·{" "}
                          {pick("Beklenen teslimat|Pending delivery")} ·{" "}
                          {day(pending.due)}
                        </p>
                      )}
                      {supplierOffers.length > 0 ? (
                        <>
                          <p className="hint">
                            {pick(
                              "Ödeme peşin. Sipariş bir cihaz yeri ayırır.|Prepaid orders reserve a device slot.",
                            )}
                          </p>
                          {offersList(supplierOffers)}
                        </>
                      ) : (
                        !pending && (
                          <p>
                            {pick(
                              "Bu model için sipariş teklifi yok.|There are no supplier quotes for this model.",
                            )}
                          </p>
                        )
                      )}
                    </>
                  )}
                  {tab === "compare" && (
                    <>
                      <MarketComparison model={model} />
                      <Compare
                        model={model}
                        needs={researchNeeds(v)}
                        topic={catalogue.topic}
                      />
                    </>
                  )}
                  {tab === "technical" && <DeviceProfile i={model} expanded />}
                </div>
                <div className="market-buy">
                  {free === 0 ? (
                    <p className="market-warning">
                      {t("market.full")}{" "}
                      <Link to="/campus">{t("nav.campus")} →</Link>
                    </p>
                  ) : (
                    lowCash && (
                      <p className="market-warning">
                        {pick(
                          "Stoktan alım nakit ömrünü ciddi ölçüde kısaltır.|Buying from stock leaves very little cash runway.",
                        )}
                      </p>
                    )
                  )}
                  <div className="market-buy-desktop">
                    {offersList(immediate)}
                  </div>
                  <button
                    className="btn btn-primary market-buy-mobile"
                    onClick={() => go("offers")}
                  >
                    {pick("Alım seçenekleri|Purchase options")}{" "}
                    <b className="mono">{money(price(model))}</b>
                  </button>
                </div>
              </div>
              {page === "offers" && (
                <div className="market-acquisition">
                  <button
                    ref={mobileBack}
                    className="btn market-back"
                    onClick={() => go("details")}
                  >
                    <ArrowLeft size={16} /> {names.model(model)}
                  </button>
                  <h2 ref={title} tabIndex={-1}>
                    {pick("Alım seçenekleri|Purchase options")}
                  </h2>
                  {free === 0 && (
                    <p className="market-warning">
                      {t("market.full")}{" "}
                      <Link to="/campus">{t("nav.campus")} →</Link>
                    </p>
                  )}
                  <div
                    role="group"
                    aria-label={pick("Alım kaynakları|Purchase sources")}
                  >
                    {offers.map((offer) => (
                      <button
                        key={offer.key}
                        className="market-offer"
                        aria-pressed={offerKey === offer.key}
                        onClick={() => setOffer(offer.key)}
                      >
                        <span>
                          <strong>{offer.name}</strong>
                          {offer.description && (
                            <small>{offer.description}</small>
                          )}
                        </span>
                        <span>
                          <b className="mono">{money(offer.price)}</b>
                          {impact(offer.price, offer.delivery !== undefined)}
                        </span>
                      </button>
                    ))}
                  </div>
                  {selectedOffer && (
                    <>
                      <FundsChange
                        offer={selectedOffer}
                        before={cashWeeks}
                        weekly={
                          weekly +
                          (selectedOffer.delivery === undefined ? idle : 0)
                        }
                      />
                      <button
                        className="btn btn-primary"
                        disabled={disabled || !selectedOffer.action}
                        onClick={() => requestPurchase(selectedOffer.key)}
                      >
                        {pick("Alımı onayla|Confirm purchase")}
                      </button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
      {confirmation && buying && (
        <ConfirmPurchase
          key={confirmation.model + "-" + buying.key}
          name={names.model(confirmation.model)}
          offer={buying}
          cashWeeks={cashWeeks}
          weekly={weekly + (buying.delivery === undefined ? idle : 0)}
          compatible={compatible(confirmation.model).length > 0}
          disabled={disabled}
          close={() => confirm(undefined)}
        />
      )}
    </div>
  );
}

function MarketSummary({
  model,
  topic,
  projects,
}: {
  model: number;
  topic?: number;
  projects: {
    p: ReturnType<typeof useView>["view"]["lab"]["projects"][number];
    index: number;
  }[];
}) {
  const { view: v } = useView();
  const { t, pick, num, money } = useI18n();
  const names = useNames();
  const kinds = useDeviceKind();
  const failure = breakRate(v.lab, model, v.t + 1);
  const sigma = deviceSigma(v.lab, model);
  const values = [
    { name: names.model(model), value: sigma },
    ...v.lab.devices.map((_, d) => ({
      name: names.device(d),
      value: installedSigma(v, d),
    })),
  ];
  const max = Math.max(1, ...values.map(({ value }) => value));
  const upkeep =
    failure > b.breakRate * 1.15
      ? "market.upkeepHigh"
      : failure < b.breakRate * 0.85
        ? "market.upkeepLow"
        : "market.upkeepMid";
  const zone = emission(model);
  return (
    <>
      {topic !== undefined && (
        <p className="market-fit">
          {pick("Seçilen konuya uygun|Fits the selected topic")} ·{" "}
          {names.topic(topic)}
        </p>
      )}
      <section className="market-scatter">
        <h3>{pick("Ölçüm saçılımı|Measurement scatter")}</h3>
        <small>
          {pick(
            "Daha düşük σ, daha tutarlı ölçüm sağlar.|Lower σ gives more consistent readings.",
          )}
        </small>
        {values.map(({ name, value }, i) => (
          <div key={i}>
            <span>{name}</span>
            <meter min={0} max={max} value={value} aria-label={name} />
            <b className="mono">σ {num(value, 2)}</b>
          </div>
        ))}
      </section>
      <dl className="market-stats">
        {[
          [
            pick("Haftalık arıza riski|Weekly failure risk"),
            num(failure * 1000, 1) + "/1000",
          ],
          [t("market.upkeep"), t(upkeep)],
          [t("market.methods"), kinds.methods(model)],
          [
            pick("Kullanılmadığında haftalık gider|Weekly cost when idle"),
            money(idleSurcharge(v.lab, "device")),
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {zone && (
        <p className="hint">
          {t("lab.zoneKey")} · {t(`effect.${zone}`)}
        </p>
      )}
      <h3>{pick("Açık araştırmalarla uyum|Active research compatibility")}</h3>
      {projects.length > 0 ? (
        <ul>
          {projects.map(({ p, index }) => (
            <li key={p.q}>
              <Link to={"/research/" + p.q}>
                {projectId(index)} · {names.topic(p.q)}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {pick(
            "Bu cihaz açık araştırmalarına uymuyor.|This device fits none of your active projects.",
          )}
        </p>
      )}
    </>
  );
}

function MarketComparison({ model }: { model: number }) {
  const { view: v } = useView();
  const { t, pick, num } = useI18n();
  const names = useNames();
  const kinds = useDeviceKind();
  const devices = [
    {
      name: names.model(model),
      model,
      sigma: placement(v, model)?.sigma ?? deviceSigma(v.lab, model),
      risk: breakRate(v.lab, model, v.t + 1),
      usable: true,
    },
    ...v.lab.devices.map((z, d) => ({
      name: names.device(d),
      model: z.model,
      sigma: installedSigma(v, d),
      risk: installedRisk(v, d),
      usable: !z.broken,
    })),
  ];
  const bestSigma = Math.min(
    ...devices.filter((device) => device.usable).map((device) => device.sigma),
  );
  const bestRisk = Math.min(
    ...devices.filter((device) => device.usable).map((device) => device.risk),
  );
  return (
    <div className="table-wrap" tabIndex={0}>
      <table className="market-comparison">
        <caption>
          {pick("Elindeki cihazlarla karşılaştır|Compare with your devices")}
        </caption>
        <thead>
          <tr>
            <th scope="col">{t("device.name")}</th>
            {devices.map((device, i) => (
              <th scope="col" key={i}>
                {device.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">σ</th>
            {devices.map((device, i) => (
              <td key={i}>
                {device.usable && device.sigma === bestSigma ? (
                  <mark>{num(device.sigma, 2)} ✓</mark>
                ) : (
                  num(device.sigma, 2)
                )}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">{pick("Arıza / 1000|Failures / 1000")}</th>
            {devices.map((device, i) => (
              <td key={i}>
                {device.usable && device.risk === bestRisk ? (
                  <mark>{num(device.risk * 1000, 1)} ✓</mark>
                ) : (
                  num(device.risk * 1000, 1)
                )}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">{t("market.methods")}</th>
            {devices.map((device, i) => (
              <td key={i}>{kinds.methods(device.model)}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
